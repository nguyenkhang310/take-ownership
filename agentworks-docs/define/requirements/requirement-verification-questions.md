# Requirement Verification Questions

The brief in `docs/requirements.md` is detailed, so only the open points are asked here.
Answers come from the lead's instructions in the session (time budget, priorities, team split).

## Question 1: Detail level
How much documentation should each AgentWorks stage produce?

A) Lean: only what the 90-minute build needs

B) Balanced

C) Thorough

X) Other (please describe after [Response]: tag below)

[Response]: A

## Question 2: Scope order
In which order is the scope delivered?

A) Required features first (store, cart, checkout, admin products, admin orders), then Extras

B) Required features and Extras together

X) Other (please describe after [Response]: tag below)

[Response]: A. If time runs short, success criteria 1, 3, 4 and 5 come first.

## Question 3: Unit of work
How is the work split?

A) One unit of work, split by file ownership in TEAM_PLAN.md (lead, BE-1 Thạch, BE-2 Đức, FE Khang)

B) Several units designed one after another

X) Other (please describe after [Response]: tag below)

[Response]: A

## Question 4: API shape
Where is the frontend/backend interface defined?

A) API_CONTRACT.md, agreed at the start; changes are announced to the team

B) Designed again in a Solution Design stage

X) Other (please describe after [Response]: tag below)

[Response]: A

## Question 5: Extras order
Which Extras go first when the required part is done?

A) Sort, cart survives refresh, phone/email validation, change order status with restock, then the rest

B) Admin overview first

X) Other (please describe after [Response]: tag below)

[Response]: A

## Question: Security Addons
Should security addon rules be enforced for this project?

A) Yes - enforce all SEC rules as blocking constraints (advised for production-grade applications)

B) No - skip all SEC rules (fits PoCs, prototypes, and experimental projects)

X) Other (please describe after [Response]: tag below)

[Response]: B. Basic input validation, no raw SQL and server-side prices are still required by the brief and checked in review.

## Question: Property Testing Addon
Should property testing (PROPTEST) rules be enforced for this project?

A) Yes - enforce all PROPTEST rules as blocking constraints

B) Partial - enforce PROPTEST rules only for pure functions and serialization round-trips

C) No - skip all PROPTEST rules

X) Other (please describe after [Response]: tag below)

[Response]: C. Example-based pytest tests for shipping and stock cover the rules.
