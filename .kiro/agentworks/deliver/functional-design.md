# Functional Design

## Purpose
**Business logic design in detail, one unit at a time**

Functional Design is concerned with:
- The unit's detailed business logic, including its algorithms
- Domain models made up of entities and how they relate
- Exact business rules, validation logic, and constraints
- A design independent of technology (infrastructure is out of scope)

**Note**: This stage builds on the high-level component design that Solution Design (DEFINE phase) produces

## Prerequisites
- Work Breakdown must be finished
- The unit of work artifacts must be on hand
- Having Solution Design done is advisable, since it gives the high-level component structure
- The execution plan must flag Functional Design as a stage that should run

## Overview
Work out the unit's business logic thoroughly. The design stays independent of technology and deals solely with business functions.

## Steps to Execute

### Step 1: Analyze Unit Context
- Load the unit definition found in `agentworks-docs/define/solution-design/unit-of-work.md`
- Load the stories assigned to the unit from `agentworks-docs/define/solution-design/unit-of-work-story-map.md`
- Confirm that you understand the unit's responsibilities and where its boundaries lie

### Step 2: Create Functional Design Plan
- Draft a plan for the functional design work, with checkboxes []
- Build the plan around business logic, domain models, and business rules
- Every plan step should get a checkbox []

### Step 3: Generate Context-Appropriate Questions
**DIRECTIVE**: Study the unit definition and the functional design artifacts to locate ALL places where an answer from the user would improve the functional design. Be proactive in raising questions so that nothing stays unclear to you.

**CRITICAL**: Treat asking as the default whenever ANY ambiguity or gap could bear on the quality of the functional design. Surplus questions cost less than building on mistaken assumptions.

- EMBED the questions inside the plan, written with the [Response]: tag format
- Target ANY ambiguity, missing information, or topic that needs to be clarified
- Add a question at every point where the user's input would strengthen a functional design decision
- **When in doubt, ask the question** - being overconfident yields weak designs

**Question categories to consider** (go through ALL categories):
- **Business Logic Modeling** - Probe the central entities, workflows, how data gets transformed, and business processes
- **Domain Model** - Probe domain concepts, how entities relate, data structures, and business objects
- **Business Rules** - Probe rules for decisions, validation logic, constraints, and business policies
- **Data Flow** - Probe what data comes in and goes out, how it is transformed, and persistence needs
- **Integration Points** - Probe how external systems are interacted with, plus APIs and exchange of data
- **Error Handling** - Probe error scenarios, failed validations, and handling of exceptions
- **Business Scenarios** - Probe edge cases, flows that deviate, and intricate business situations
- **Frontend Components** (if applicable) - Probe how UI components are structured, what users do, management of state, and the handling of forms

### Step 4: Store Plan
- Store the plan at `agentworks-docs/deliver/plans/{unit-name}-functional-design-plan.md`
- Keep every [Response]: tag in place so the user has somewhere to give input

### Step 5: Collect and Analyze Answers
- Hold until the user has completed every [Response]: tag
- **MANDATORY**: Go through ALL responses attentively and spot any that are vague or ambiguous
- **CRITICAL**: Append follow-up questions for ANY unclear response - do not continue while any ambiguity is left
- Be alert to replies like "somewhere between", "mix of", "not sure", "maybe", "depends"
- Set up a clarification questions file the moment ANY ambiguity turns up
- **Do not move on until ALL ambiguities are settled**

### Step 6: Generate Functional Design Artifacts
- Write `agentworks-docs/deliver/{unit-name}/functional-design/business-logic-model.md`
- Write `agentworks-docs/deliver/{unit-name}/functional-design/business-rules.md`
- Write `agentworks-docs/deliver/{unit-name}/functional-design/domain-entities.md`
- If the unit includes frontend/UI work, also write `agentworks-docs/deliver/{unit-name}/functional-design/frontend-components.md`
  - The hierarchy and structure of components
  - Definitions of props and state for each component
  - Flows of user interaction
  - Rules for validating forms
  - API integration points (which backend endpoints each component calls)

### Step 7: Present Completion Message
- Present the completion message in this layout:
     1. **Completion Announcement** (mandatory): Always begin the message with this:

```markdown
# Functional Design Complete - [unit-name]
```

     2. **AI Summary** (optional): Provide a bullet-point summary, structured, of the functional design
        - Format: "Functional design has created [description]:"
        - Name the main business logic models and entities (as bullets)
        - State the business rules and validation logic that were set out
        - Cover how the domain model is structured and how its parts relate
        - DO NOT put any workflow instructions in it, such as "before we proceed", "let me know", "please review" or "proceed to next phase"
        - Keep it factual and about the content only
     3. **Formatted Workflow Message** (mandatory): Always end the message with exactly this format:

```markdown
> **<u>**REVIEW NEEDED:**</u>**  
> Please inspect the functional design artifacts at: `agentworks-docs/deliver/[unit-name]/functional-design/`



> **<u>**WHAT COMES NEXT?**</u>**
>
> **Your options:**
>
> **REVISE** - Request edits to the functional design based on your review  
> **PROCEED TO NEXT STAGE** - Approve functional design and move on to **[next-stage-name]**

---
```

### Step 8: Wait for Explicit Approval
- Do not move forward before the user gives explicit approval of the functional design
- That approval must be plain and unambiguous
- If the user requests changes, revise the design and go through the approval process once more

### Step 9: Record Approval and Update Progress
- Write the approval to audit.md, with a timestamp
- Capture the user's approval reply, also timestamped
- Tick the Functional Design stage as complete in state.md
