# Implementation - Detailed Steps

## Overview
For each unit of work, this stage produces code in two connected parts:
- **Part 1 - Planning**: Draft a detailed implementation plan made of explicit steps
- **Part 2 - Generation**: Carry out the approved plan to produce code, tests, and supporting artifacts

**Note**: In brownfield projects, "generate" means changing existing files where that fits, rather than adding duplicates.

## Prerequisites
- Unit Design Drafting must be complete for the unit
- Non-Functional Implementation (when it ran) must be complete for the unit
- All unit design artifacts must be available
- The unit is ready for implementation

---

# PART 1: PLANNING

## Step 1: Analyze Unit Context
- [ ] Read the unit design artifacts that Unit Design Drafting produced
- [ ] Read the unit story map to learn which stories are assigned
- [ ] Identify the unit's dependencies and interfaces
- [ ] Confirm the unit is ready for implementation

## Step 2: Create Detailed Unit Implementation Plan
- [ ] Read the workspace root and the project type from `agentworks-docs/state.md`
- [ ] Decide where the code goes (the Critical Rules list the structure patterns)
- [ ] **Brownfield only**: Look through the codebase analysis code-structure.md for existing files that need changes
- [ ] Write down exact paths (never agentworks-docs/)
- [ ] Write explicit steps for the unit's implementation:
  - Project Structure Setup (greenfield only)
  - Business Logic Generation
  - Business Logic Unit Testing
  - Business Logic Summary
  - API Layer Generation
  - API Layer Unit Testing
  - API Layer Summary
  - Repository Layer Generation
  - Repository Layer Unit Testing
  - Repository Layer Summary
  - Frontend Components Generation (if applicable)
  - Frontend Components Unit Testing (if applicable)
  - Frontend Components Summary (if applicable)
  - Database Migration Scripts (if data models exist)
  - Documentation Generation (API docs, README updates)
  - Deployment Artifacts Generation
- [ ] Number the steps in sequence
- [ ] Add references that map steps to stories
- [ ] Put a checkbox [ ] on every step

## Step 3: Include Unit Implementation Context
- [ ] Record the following for this unit:
  - The stories this unit delivers
  - What it depends on in other units/services
  - The interfaces and contracts it is expected to offer
  - The database entities it owns
  - Its service boundaries and responsibilities

## Step 4: Create Unit Plan Document
- [ ] Save the finished plan as `agentworks-docs/deliver/plans/{unit-name}-implementation-plan.md`
- [ ] Number the steps (Step 1, Step 2, etc.)
- [ ] Add the unit context and its dependencies
- [ ] Add story traceability
- [ ] Make sure the plan can be executed one step after another
- [ ] State clearly that this plan is the single source of truth for Implementation

## Step 5: Summarize Unit Plan
- [ ] Give the user a summary of the unit implementation plan
- [ ] Point out the overall approach to generating the unit
- [ ] Describe the order of steps and which stories they cover
- [ ] State the total step count and the estimated scope

## Step 6: Log Approval Prompt
- [ ] Prior to requesting approval, record the prompt and a timestamp in `agentworks-docs/audit.md`
- [ ] Add a pointer to the full unit implementation plan
- [ ] Format the timestamp as ISO 8601

## Step 7: Wait for Explicit Approval
- [ ] Do not proceed until the user explicitly approves the unit implementation plan
- [ ] The approval must cover the whole plan and the full generation sequence
- [ ] When the user asks for changes, revise the plan and run the approval process again

## Step 8: Record Approval Response
- [ ] Record the user's approval response and a timestamp in `agentworks-docs/audit.md`
- [ ] Quote the user's response text exactly
- [ ] Make the approval status explicit

## Step 9: Update Progress
- [ ] Mark Implementation Part 1 (Planning) complete in `state.md`
- [ ] Refresh the "Current Status" section
- [ ] Get ready to move into Implementation

---

# PART 2: GENERATION

## Step 10: Load Unit Implementation Plan
- [ ] Read the entire plan from `agentworks-docs/deliver/plans/{unit-name}-implementation-plan.md`
- [ ] Find the next step that is not finished (the first [ ] checkbox)
- [ ] Load the context for that step (unit, dependencies, stories)

## Step 11: Execute Current Step
- [ ] Check the target directory named in the plan (never agentworks-docs/)
- [ ] **Brownfield only**: Find out whether the target file already exists
- [ ] Produce exactly what the current step describes:
  - **File already exists**: Edit it in place (never create `ClassName_modified.java`, `ClassName_new.java`, and the like)
  - **File does not exist**: Create it as a new file
- [ ] Put output in the right places:
  - **Application Code**: Workspace root, following the project structure
  - **Documentation**: `agentworks-docs/deliver/{unit-name}/code/` (markdown only)
  - **Build/Config Files**: Workspace root
- [ ] Satisfy the unit's story requirements
- [ ] Honor dependencies and interfaces

## Step 12: Update Progress
- [ ] Tick the finished step as [x] in the unit implementation plan
- [ ] Tick the matching unit stories as [x] once their implementation is done
- [ ] Refresh the current status in `agentworks-docs/state.md`
- [ ] **Brownfield only**: Confirm no duplicate files appeared (for instance, no `ClassName_modified.java` sitting next to `ClassName.java`)
- [ ] Save every generated artifact

## Step 13: Continue or Complete Generation
- [ ] While steps remain, go back to Step 10
- [ ] Once every step is done, move on to the completion message

## Step 14: Present Completion Message
- Present the completion message in this layout:
     1. **Completion Announcement** (mandatory): Always open with this:

```markdown
# Implementation Complete - [unit-name]
```

     2. **AI Summary** (optional): Give a structured bullet-point summary
        - **Brownfield**: Separate modified files from created ones (e.g., "• Modified: `src/services/user-service.ts`", "• Created: `src/services/auth-service.ts`")
        - **Greenfield**: List the created files with their paths (e.g., "• Created: `src/services/user-service.ts`")
        - List tests, documentation, and deployment artifacts with their paths
        - Stay factual and leave out workflow instructions
     3. **Formatted Workflow Message** (mandatory): Always close with this exact format:

```markdown
> **<u>**REVIEW NEEDED:**</u>**  
> Please inspect the generated code at:
> - **Application Code**: `[actual-workspace-path]`
> - **Documentation**: `agentworks-docs/deliver/[unit-name]/code/`



> **<u>**WHAT COMES NEXT?**</u>**
>
> **Your options:**
>
> **REVISE** - Request edits to the generated code based on your review  
> **PROCEED TO NEXT STAGE** - Approve implementation and move on to **[next-unit/Build & Verify]**

---
```

## Step 15: Wait for Explicit Approval
- Do not proceed until the user explicitly approves the generated code
- The approval must be clear and unambiguous
- When the user asks for changes, update the code and run the approval process again

## Step 16: Record Approval and Update Progress
- Log the approval in audit.md with a timestamp
- Record the user's approval response with a timestamp
- Mark the Implementation stage complete for this unit in state.md

---

## Critical Rules

### Code Location Rules
- **Application code**: Workspace root only (NEVER agentworks-docs/)
- **Documentation**: agentworks-docs/ only (markdown summaries)
- **Read the workspace root** from state.md prior to generating code

**Structure patterns by project type**:
- **Brownfield**: Follow the structure already there (e.g., `src/main/java/`, `lib/`, `pkg/`)
- **Greenfield single unit**: `src/`, `tests/`, `config/` in the workspace root
- **Greenfield multi-unit (microservices)**: `{unit-name}/src/`, `{unit-name}/tests/`
- **Greenfield multi-unit (monolith)**: `src/{unit-name}/`, `tests/{unit-name}/`

### Brownfield File Modification Rules
- Look for the file before generating anything
- When it exists: Edit it in place (never create copies like `ClassName_modified.java`)
- When it does not exist: Create it as a new file
- Confirm there are no duplicate files once generation ends (Step 12)

### Planning Phase Rules
- Write explicit, numbered steps for every generation activity
- Keep story traceability inside the plan
- Record the unit context and its dependencies
- Obtain explicit user approval ahead of generation

### Generation Phase Rules
- **NO HARDCODED LOGIC**: Run only what the unit plan spells out
- **FOLLOW PLAN EXACTLY**: Do not stray from the step order
- **UPDATE CHECKBOXES**: Tick [x] right after each step finishes
- **STORY TRACEABILITY**: Tick unit stories [x] as their functionality gets implemented
- **RESPECT DEPENDENCIES**: Implement only after the unit's dependencies are met

### Automation Friendly Code Rules
When producing UI code (web, mobile, desktop), make the elements easy to drive from automation:
- Put `data-testid` attributes on interactive elements (buttons, inputs, links, forms)
- Name them consistently as `{component}-{element-role}` (e.g., `login-form-submit-button`, `user-list-search-input`)
- Steer clear of dynamic or auto-generated IDs that shift between renders
- Keep `data-testid` values steady as the code changes (change one only when the element's purpose changes)

## Completion Criteria
- A full unit implementation plan exists and has been approved
- Every step in the unit implementation plan is ticked [x]
- All unit stories are implemented as the plan describes
- All code and tests are generated (the tests get run in the Build & Verify phase)
- Deployment artifacts are generated
- The whole unit is ready for building and verification
