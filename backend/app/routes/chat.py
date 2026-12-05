"""Customer chat with the AI assistant, live chat control and the seller assistant.

Owner: Lead. See API_CONTRACT.md, section "Chat và trợ lý AI".
Customers poll their conversation; the seller sees every conversation in admin,
can take one over (the AI then stays quiet), reply by hand, ask for a drafted
reply, or ask the seller assistant about the shop.
"""

import json
from typing import Literal

import sqlalchemy as sa
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, field_validator

from backend.app import assistant
from backend.app.chat_store import (
    all_orders,
    all_products,
    chat_messages,
    chat_sessions,
    engine,
    ensure_tables,
    message_dict,
    new_session_id,
    now,
    session_dict,
)

router = APIRouter()


class SessionIn(BaseModel):
    customer_name: str | None = Field(default=None, max_length=80)


class MessageIn(BaseModel):
    text: str = Field(min_length=1, max_length=1000)

    @field_validator("text")
    @classmethod
    def not_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Tin nhắn trống")
        return v.strip()


class ModeIn(BaseModel):
    mode: Literal["ai", "human"]


class QuestionIn(BaseModel):
    question: str = Field(min_length=1, max_length=1000)


# ------------------------------------------------------------------ helpers

def _conn():
    eng = engine()
    ensure_tables(eng)
    return eng


def _get_session(conn, session_id: str):
    row = conn.execute(sa.select(chat_sessions).where(chat_sessions.c.id == session_id)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy cuộc trò chuyện")
    return row


def _messages(conn, session_id: str, after: int = 0) -> list[dict]:
    rows = conn.execute(
        sa.select(chat_messages)
        .where(chat_messages.c.session_id == session_id, chat_messages.c.id > after)
        .order_by(chat_messages.c.id)
    ).fetchall()
    by_id = {p["id"]: p for p in all_products(conn)}
    return [message_dict(r, by_id) for r in rows]


def _add_message(conn, session_id: str, role: str, text: str, product_ids: list[str] | None = None, **session_changes):
    ts = now()
    conn.execute(
        sa.insert(chat_messages).values(
            session_id=session_id, role=role, text=text,
            product_ids=json.dumps(product_ids or []), created_at=ts,
        )
    )
    conn.execute(
        sa.update(chat_sessions).where(chat_sessions.c.id == session_id).values(updated_at=ts, **session_changes)
    )


def _history(conn, session_id: str) -> list[dict]:
    return [{"role": m["role"], "text": m["text"]} for m in _messages(conn, session_id)]


def _sessions(conn) -> list[dict]:
    rows = conn.execute(sa.select(chat_sessions).order_by(chat_sessions.c.updated_at.desc())).fetchall()
    return [session_dict(r) for r in rows]


# ------------------------------------------------------------------ customer

@router.get("/chat/status")
def chat_status() -> dict:
    """Whether Gemini is configured; the chat works either way."""
    return {"gemini": assistant.gemini_enabled()}


@router.post("/chat/sessions", status_code=201)
def start_session(body: SessionIn | None = None) -> dict:
    eng = _conn()
    sid, ts = new_session_id(), now()
    name = ((body.customer_name or "").strip() or None) if body else None
    with eng.begin() as conn:
        conn.execute(
            sa.insert(chat_sessions).values(
                id=sid, customer_name=name, mode="ai", needs_human=False, created_at=ts, updated_at=ts
            )
        )
        _add_message(
            conn, sid, "assistant",
            "Chào anh chị, mình là trợ lý của Take Ownership. Anh chị cần tìm laptop, điện thoại, "
            "máy tính bảng hay phụ kiện, ngân sách khoảng bao nhiêu.",
        )
        return {"session": session_dict(_get_session(conn, sid)), "messages": _messages(conn, sid)}


@router.get("/chat/sessions/{session_id}")
def get_session(session_id: str, after: int = 0) -> dict:
    """Poll a conversation: messages with id > after."""
    with _conn().connect() as conn:
        row = _get_session(conn, session_id)
        return {"session": session_dict(row), "messages": _messages(conn, session_id, after)}


@router.post("/chat/sessions/{session_id}/messages")
def customer_message(session_id: str, body: MessageIn) -> dict:
    """Store the customer's message; the assistant answers unless the seller took over."""
    eng = _conn()
    with eng.begin() as conn:
        row = _get_session(conn, session_id)
        before = conn.execute(sa.select(sa.func.max(chat_messages.c.id))).scalar() or 0
        _add_message(conn, session_id, "customer", body.text)
        mode = row.mode
        history = _history(conn, session_id) if mode == "ai" else []
        products = all_products(conn) if mode == "ai" else []

    # The Gemini call happens outside the transaction so the database is not held.
    if mode == "ai":
        answer = assistant.customer_reply(body.text, history[:-1], products)
        with eng.begin() as conn:
            changes = {"needs_human": True} if answer["needs_human"] else {}
            _add_message(conn, session_id, "assistant", answer["reply"], answer["product_ids"], **changes)

    with eng.connect() as conn:
        return {"session": session_dict(_get_session(conn, session_id)), "messages": _messages(conn, session_id, before), "assistant_source": answer["source"] if mode == "ai" else "human"}


# ------------------------------------------------------------------ seller (admin)

@router.get("/admin/chat/sessions")
def list_sessions() -> list[dict]:
    """Every conversation, most recent activity first, with its last message."""
    with _conn().connect() as conn:
        result = []
        for s in _sessions(conn):
            last = conn.execute(
                sa.select(chat_messages)
                .where(chat_messages.c.session_id == s["id"])
                .order_by(chat_messages.c.id.desc())
                .limit(1)
            ).fetchone()
            s["last_message"] = {"role": last.role, "text": last.text} if last else None
            result.append(s)
        return result


@router.get("/admin/chat/sessions/{session_id}")
def admin_get_session(session_id: str, after: int = 0) -> dict:
    return get_session(session_id, after)


@router.post("/admin/chat/sessions/{session_id}/mode")
def set_mode(session_id: str, body: ModeIn) -> dict:
    """Live chat control: "human" = the seller takes over, "ai" = hand back to the assistant."""
    with _conn().begin() as conn:
        _get_session(conn, session_id)
        text = (
            "Người bán đã tham gia cuộc trò chuyện." if body.mode == "human"
            else "Trợ lý tự động tiếp tục hỗ trợ anh chị."
        )
        changes = {"mode": body.mode}
        if body.mode == "human":
            changes["needs_human"] = False
        _add_message(conn, session_id, "assistant", text, **changes)
        return {"session": session_dict(_get_session(conn, session_id)), "messages": _messages(conn, session_id)}


@router.post("/admin/chat/sessions/{session_id}/messages")
def seller_message(session_id: str, body: MessageIn) -> dict:
    """The seller replies by hand. Replying takes the conversation over from the AI."""
    with _conn().begin() as conn:
        row = _get_session(conn, session_id)
        before = conn.execute(sa.select(sa.func.max(chat_messages.c.id))).scalar() or 0
        if row.mode != "human":
            _add_message(conn, session_id, "assistant", "Người bán đã tham gia cuộc trò chuyện.")
        _add_message(conn, session_id, "seller", body.text, mode="human", needs_human=False)
        return {"session": session_dict(_get_session(conn, session_id)), "messages": _messages(conn, session_id, before)}


@router.post("/admin/chat/sessions/{session_id}/draft")
def draft_reply(session_id: str) -> dict:
    """A suggested reply for the seller to edit and send; nothing is sent."""
    with _conn().connect() as conn:
        _get_session(conn, session_id)
        history = _history(conn, session_id)
        products = all_products(conn)
    draft = assistant.draft_seller_reply(history, products)
    by_id = {p["id"]: p for p in products}
    return {"reply": draft["reply"], "products": [by_id[i] for i in draft["product_ids"]], "source": draft["source"]}


@router.post("/admin/assistant")
def ask_seller_assistant(body: QuestionIn) -> dict:
    """The seller asks about the shop: stock, orders, revenue, waiting chats."""
    with _conn().connect() as conn:
        products = all_products(conn)
        orders = all_orders(conn)
        sessions = _sessions(conn)
    return assistant.seller_reply(body.question.strip(), products, orders, sessions)
