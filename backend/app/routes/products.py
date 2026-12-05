"""Product CRUD, search, filters and sorting."""

from typing import Annotated, Literal

import sqlalchemy as sa
from fastapi import APIRouter, HTTPException, Response, status
from pydantic import BaseModel, Field, ValidationInfo, field_validator

from backend.app.db import PRODUCT_ID_LOCK, engine, order_lines, products, transaction_lock
from backend.app.routes.meta import list_images

router = APIRouter()
Category = Literal["laptop", "dien-thoai", "may-tinh-bang", "phu-kien"]
Grade = Literal["A", "B", "C", "Parts"]
Sort = Literal["price_asc", "price_desc", "battery_asc", "battery_desc"]
NonNegativeInteger = Annotated[int, Field(strict=True, ge=0, le=2**63 - 1)]
Battery = Annotated[int, Field(strict=True, ge=0, le=100)]

SORT_COLUMNS = {
    "price_asc": products.c.price.asc(),
    "price_desc": products.c.price.desc(),
    "battery_asc": products.c.battery.asc().nulls_last(),
    "battery_desc": products.c.battery.desc().nulls_last(),
}


class ProductInput(BaseModel):
    name: str
    category: Category
    grade: Grade
    battery: Battery | None
    price: NonNegativeInteger
    stock: NonNegativeInteger
    description: str
    image: str | None

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Tên sản phẩm không được để trống")
        return value.strip()

    @field_validator("battery")
    @classmethod
    def validate_battery(cls, value: int | None, info: ValidationInfo) -> int | None:
        category = info.data.get("category")
        if category == "phu-kien" and value is not None:
            raise ValueError("Phụ kiện phải có battery là null")
        if category is not None and category != "phu-kien" and value is None:
            raise ValueError("Thiết bị phải có battery từ 0 đến 100")
        return value

    @field_validator("image")
    @classmethod
    def validate_image(cls, value: str | None) -> str | None:
        if value is not None and value not in list_images():
            raise ValueError("Ảnh không có trong danh sách ảnh hợp lệ")
        return value


@router.get("/products")
def list_products(
    q: str | None = None,
    category: Category | None = None,
    grade: Grade | None = None,
    sort: Sort | None = None,
) -> list[dict]:
    statement = sa.select(products)
    if q:
        folded = sa.func.casefold(products.c.name) if engine.dialect.name == "sqlite" else sa.func.lower(products.c.name)
        statement = statement.where(folded.contains(q.casefold(), autoescape=True))
    if category is not None:
        statement = statement.where(products.c.category == category)
    if grade is not None:
        statement = statement.where(products.c.grade == grade)
    if sort is not None:
        statement = statement.order_by(SORT_COLUMNS[sort])
    with engine.connect() as conn:
        return [dict(row) for row in conn.execute(statement.order_by(products.c.id)).mappings()]


def product_or_404(row) -> dict:
    if row is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm")
    return dict(row)


@router.get("/products/{product_id}")
def get_product(product_id: str) -> dict:
    with engine.connect() as conn:
        statement = sa.select(products).where(products.c.id == product_id)
        return product_or_404(conn.execute(statement).mappings().one_or_none())


@router.post("/products", status_code=status.HTTP_201_CREATED)
def create_product(product: ProductInput) -> dict:
    # Reserve IDs referenced by past orders, including deleted products.
    ids = sa.union_all(sa.select(products.c.id), sa.select(order_lines.c.product_id)).subquery()
    last_number = sa.select(sa.func.max(sa.cast(sa.func.substr(ids.c.id, 2), sa.Integer))).scalar_subquery()
    next_id = sa.func.printf("d%02d", sa.func.max(10, sa.func.coalesce(last_number, 0)) + 1)
    values = product.model_dump()
    # One write statement allocates the ID and inserts the row.
    statement = (
        products.insert()
        .from_select(["id", *values], sa.select(next_id, *(sa.literal(value) for value in values.values())))
        .returning(*products.c)
    )
    with engine.begin() as conn:
        if conn.dialect.name == "postgresql":
            transaction_lock(conn, PRODUCT_ID_LOCK)
            number = max(10, conn.scalar(sa.select(last_number)) or 0) + 1
            statement = products.insert().values(id=f"d{number:02d}", **values).returning(*products.c)
        return dict(conn.execute(statement).mappings().one())


@router.put("/products/{product_id}")
def update_product(product_id: str, product: ProductInput) -> dict:
    statement = (
        products.update()
        .where(products.c.id == product_id)
        .values(**product.model_dump())
        .returning(*products.c)
    )
    with engine.begin() as conn:
        return product_or_404(conn.execute(statement).mappings().one_or_none())


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: str) -> Response:
    with engine.begin() as conn:
        result = conn.execute(products.delete().where(products.c.id == product_id))
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
