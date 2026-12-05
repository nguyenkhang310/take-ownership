# Execution Plan

## Detailed Analysis Summary

### Transformation Scope (Brownfield Only)
- **Transformation Type**: Single component set on a fresh scaffold (feature build)
- **Primary Changes**: Fill the backend stubs (db, seed, routes, rules), replace the Vite sample page with the store and admin, write the tests
- **Related Components**: `backend/app/*`, `backend/seed.py`, `frontend/src/*`, `e2e/`

### Change Impact Assessment
- **User-facing changes**: Yes. Whole store and admin.
- **Structural changes**: No. The structure in `.kiro/steering/structure.md` is kept.
- **Data model changes**: Yes. New tables `products`, `orders`, `order_lines`.
- **API changes**: Yes. New JSON API, defined in `API_CONTRACT.md`.
- **NFR impact**: Yes. Tests, brand, offline run.

### Component Relationships (Brownfield Only)
```text
+-----------+   /api, /images   +-----------+   SQLAlchemy Core   +--------+
| frontend  | ----------------> |  backend  | ------------------> | SQLite |
| (Vite)    |   (Vite proxy)    | (FastAPI) |                     |  file  |
+-----------+                   +-----------+                     +--------+
```

### Risk Assessment
- **Risk Level**: Medium (hard 90-minute limit, four people on one branch)
- **Rollback Complexity**: Easy (small commits on main)
- **Testing Complexity**: Moderate (three test runners, one e2e)

## Workflow Visualization

```mermaid
flowchart TD
    Start(["User Request"])

    subgraph DEFINE["DEFINE PHASE"]
        WS["Workspace Scan<br/><b>COMPLETED</b>"]
        CA["Codebase Analysis<br/><b>SKIP</b>"]
        RA["Requirements Analysis<br/><b>COMPLETED</b>"]
        US["User Stories<br/><b>SKIP</b>"]
        DP["Delivery Planning<br/><b>COMPLETED</b>"]
        SolDesign["Solution Design<br/><b>SKIP</b>"]
        WorkBrk["Work Breakdown<br/><b>SKIP</b>"]
    end

    subgraph DELIVER["DELIVER PHASE"]
        FD["Functional Design<br/><b>SKIP</b>"]
        NFRQ["Non-Functional Requirements<br/><b>SKIP</b>"]
        NFRDS["Non-Functional Requirements Design<br/><b>SKIP</b>"]
        ID["Infrastructure Design<br/><b>SKIP</b>"]
        IMPL["Implementation<br/>(Planning + Generation)<br/><b>EXECUTE</b>"]
        BV["Build and Verify<br/><b>EXECUTE</b>"]
    end

    subgraph OPERATE["OPERATE PHASE"]
        OPR["Operate<br/><b>PLACEHOLDER</b>"]
    end

    Start --> WS
    WS --> RA
    RA --> DP
    DP --> IMPL
    IMPL --> BV
    BV --> End(["Complete"])

    style WS fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style DP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style IMPL fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BV fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style CA fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style US fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style SolDesign fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style WorkBrk fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style FD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRQ fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRDS fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style OPR fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000

    linkStyle default stroke:#333,stroke-width:2px
```

Text version: Workspace Scan (done) -> Requirements Analysis (done) -> Delivery Planning (done) -> Implementation -> Build and Verify -> Complete. Every other stage is skipped.

## Phases to Execute

### DEFINE PHASE
- [x] Workspace Scan (COMPLETED)
- [x] Codebase Analysis (SKIPPED)
- [x] Requirements Analysis (COMPLETED)
- [x] User Stories (SKIPPED)
- [x] Execution Plan (IN PROGRESS)
- [ ] Solution Design - SKIP
  - **Rationale**: The stack is fixed in `docs/TECH_STACK.md`, and the API and data model are fixed in `API_CONTRACT.md`
- [ ] Work Breakdown - SKIP
  - **Rationale**: One unit of work. Parallel work is split by file ownership in `TEAM_PLAN.md`

### DELIVER PHASE
- [ ] Functional Design - SKIP
  - **Rationale**: Business rules are short and stated in requirements.md (BR-1 to BR-6)
- [ ] Non-Functional Requirements - SKIP
  - **Rationale**: Stack and quality bar are given by the brief
- [ ] Non-Functional Requirements Design - SKIP
  - **Rationale**: Nothing beyond the fixed stack
- [ ] Infrastructure Design - SKIP
  - **Rationale**: Local app, deployment is out of scope
- [ ] Implementation - EXECUTE (ALWAYS)
  - **Rationale**: Planning the implementation and writing the code is needed
- [ ] Build and Verify - EXECUTE (ALWAYS)
  - **Rationale**: Building, testing, and verifying is required

### OPERATE PHASE
- [ ] Operate - PLACEHOLDER
  - **Rationale**: Deployment and monitoring workflows still to come

## Implementation order (one unit, four owners in parallel)

| Step | Owner | Work | Done when |
|---|---|---|---|
| 1 | Lead | Scaffold: four npm commands, stubs, test harness | `npm test` green on the scaffold (done, b0912be) |
| 2 | Thạch (BE-1) | `db.py`, `seed.py`, `/api/meta`, `/api/images`, products CRUD with search/filter/sort | `test_products.py` green |
| 3 | Đức (BE-2) | `rules.py`, `/api/cart/quote`, orders with stock in one transaction | `test_rules.py`, `test_orders.py` green |
| 4 | Khang (FE) | Home, Product, Cart, Checkout, Confirmation, AdminProducts, AdminOrders | Vitest green, pages work against the API |
| 5 | Lead | Wire `init_db()` at startup, e2e place-order test, review, security pass | `npm test` green end to end |
| 6 | All | Extras in the order listed in requirements.md | Each extra has a test or a manual check |

## Estimated Timeline
- **Total Phases**: 5 (Workspace Scan, Requirements Analysis, Delivery Planning, Implementation, Build and Verify)
- **Estimated Duration**: 90 minutes. Define until 10:20, implementation until 11:00, build and verify until 11:15, submission until 11:22.

## Success Criteria
- **Primary Goal**: The 8 success criteria in `docs/requirements.md`, with 1, 3, 4 and 5 first
- **Key Deliverables**: Working store and admin, four npm commands, tests, `agentworks-docs/`, `SUBMISSION.md`
- **Quality Gates**: `npm test` green. Manual walk through each success criterion in Chrome with no console errors. At least 5 commits spread over at least 45 minutes.
