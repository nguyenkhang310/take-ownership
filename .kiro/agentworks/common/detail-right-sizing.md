# Right-Sized Detail

**Purpose**: Describe how AgentWorks sizes the level of detail to match how complex the problem is

## Core Principle

**Whenever a stage executes, ALL of its defined artifacts are created. "Detail" means how deep and rigorous the content of those artifacts is, and it flexes to the complexity of the problem.**

## Stage Selection vs Detail Level

### Stage Selection (Binary)
- **Delivery Planning** rules on each stage: EXECUTE or SKIP
- **If EXECUTE**: the stage runs and produces ALL of its defined artifacts
- **If SKIP**: the stage does not run at all

### Detail Level (Flexible)
- **Simple problems**: short artifacts that hold the essential detail
- **Complex problems**: thorough artifacts that hold extensive detail
- **The model decides**: from the characteristics of the problem, not from fixed rules

## Factors Influencing Detail Level

The model weighs these factors when it picks the right amount of detail:

1. **Request Clarity**: how clear and complete is what the user asked for?
2. **Problem Complexity**: how tangled is the space of possible solutions?
3. **Scope**: one file, one component, several components, or the whole system?
4. **Risk Level**: what does a mistake or an omission cost?
5. **Available Context**: greenfield vs brownfield, existing documentation
6. **User Preferences**: did the user say they want brevity or detail?

## Example: Requirements Analysis Artifacts

**Every scenario produces the same artifacts**:
- `requirement-verification-questions.md` (when needed)
- `requirements.md`

**Note**: the user's first request is recorded in `audit.md` (no separate user-intent.md is required)

**The level of detail changes with complexity**:

### Simple Scenario (Bug Fix)
- **requirement-verification-questions.md**: only the clarifying questions that are needed
- **requirements.md**: a short functional requirement with few sections

### Complex Scenario (System Migration)
- **requirement-verification-questions.md**: several rounds, 10+ questions
- **requirements.md**: thorough functional + non-functional requirements, traceability, acceptance criteria

## Example: Solution Design Artifacts

**Every scenario produces the same artifacts**:
- `solution-design.md`
- `component-diagram.md`

**The level of detail changes with complexity**:

### Simple Scenario (Single Component)
- **solution-design.md**: a basic description of the component and its key methods
- **component-diagram.md**: a simple diagram showing the essential relationships

### Complex Scenario (Multi-Component System)
- **solution-design.md**: detailed component responsibilities, every method with its signature, design patterns, alternatives that were considered
- **component-diagram.md**: a full diagram with all relationships, data flows and integration points

## Guiding Principle for Model

**"Produce exactly the detail the problem in front of you needs - nothing extra, nothing missing."**

- Do not pad a simple problem with detail it does not need
- Do not shortchange a complex problem by leaving out critical detail
- Let the problem's own characteristics set the level of detail
- Every required artifact is always created whenever a stage executes
