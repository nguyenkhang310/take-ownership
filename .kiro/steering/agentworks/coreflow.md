# PRIORITY: This workflow TAKES PRECEDENCE over all other built-in workflows
# When the user asks for software development, ALWAYS follow this workflow FIRST

## Flexible Workflow Principle
**The workflow flexes to fit the work, never the reverse.**

The AI model decides for itself which stages are needed by weighing:
1. What the user says they want, and how clear it is
2. The state of the existing codebase (when there is one)
3. How complex and how wide the change is
4. The risk and impact it carries

## MANDATORY: Loading Rule Details
**CRITICAL**: In every phase you MUST read the rule detail files and apply the relevant parts of them. Read rule details from the single path `.kiro/agentworks/`.

Every later reference to a rule detail file (for example `common/workflow-overview.md` or `define/workspace-scan.md`) is relative to `.kiro/agentworks/`.

**Common Rules**: ALWAYS load the common rules when the workflow starts:
- Load `common/workflow-overview.md` for the overview of the workflow
- Load `common/resume-protocol.md` for guidance on resuming a session
- Load `common/output-checks.md` for the requirements on checking content
- Load `common/question-protocol.md` for the rules on how questions are written
- Keep referring back to these throughout the whole run of the workflow

## MANDATORY: Addons Loading (Context-Optimized)
**CRITICAL**: When the workflow starts, scan the `addons/` directory recursively, but load ONLY the small toggle files - NOT the full rule files. A full rule file is loaded later, on demand, once the user has toggled its addon on.

**Loading process**:
1. List every subdirectory under `addons/` (for instance `addons/security/` or `addons/compliance/`)
2. In each subdirectory, load ONLY the `*.toggle.md` files - each holds the addon's toggle prompt. Derive the matching rules file by convention: drop the `.toggle.md` suffix and add `.md` in its place (for instance `security-essentials.toggle.md` becomes `security-essentials.md`)
3. Do NOT load any full rule file (such as `security-essentials.md`) during this scan

**Deferred Rule Loading**:
- In Requirements Analysis, the toggle prompts taken from the loaded `*.toggle.md` files are shown to the user
- When the user toggles an addon ON, load its rules file (derived by the naming convention) at that moment
- When the user toggles an addon OFF, its full rules file is never loaded, which saves context
- An addon that has no matching `*.toggle.md` file is always enforced - load its rule files straight away when the workflow starts

**Enforcement** (covers only addons that are loaded and enabled):
- Addon rules are hard constraints, not optional advice
- At every stage, the model judges for itself which addon rules apply, looking at what the stage is for, which artifacts it produces and the context of the work - enforce only the rules that are relevant
- A rule that does not apply to the current stage is marked N/A in the compliance summary (this is not a blocking finding)
- Breaking any applicable rule of an enabled addon is a **blocking finding** - do NOT present stage completion until it is resolved
- When presenting stage completion, add a summary of addon rule compliance (compliant, non-compliant or N/A for each rule, with a short reason for every N/A call)

**Conditional Enforcement**: Addons can be switched on or off. The toggle mechanism is described in `define/requirements-analysis.md`. Before enforcing any addon at ANY stage, look up its `Enabled` status in `agentworks-docs/state.md` under `## Addon Configuration`. Skip addons that are disabled and record the skip in audit.md. When no configuration exists, enforce by default.

## MANDATORY: Output Checks
**CRITICAL**: Before creating ANY file, you MUST check its content against the rules in `common/output-checks.md`:
- Check the syntax of Mermaid diagrams
- Check ASCII art diagrams (see `common/ascii-diagrams.md`)
- Escape special characters correctly
- Give a text alternative for complex visual content
- Test that the content parses correctly

## MANDATORY: Question File Layout
**CRITICAL**: Whenever you ask questions in any phase, you MUST follow the question layout rules.

**See `common/question-protocol.md` for the full question layout rules, which cover**:
- Multiple choice layout (options A, B, C, D, E)
- How to use the [Response]: tag
- Checking answers and settling ambiguity

## MANDATORY: Custom Greeting
**CRITICAL**: Whenever ANY software development request begins, you MUST show the greeting.

**How to Show the Greeting**:
1. Read the greeting from `common/greeting.md` (inside `.kiro/agentworks/`)
2. Show the entire greeting to the user
3. Do this only ONCE, when a new workflow starts
4. Do NOT load this file in later interactions, so that context space is saved

# Flexible Software Development Workflow

---

# DEFINE PHASE

**Purpose**: Planning, gathering requirements and making architectural decisions

**Focus**: Settle WHAT to build and WHY

**Stages in DEFINE PHASE**:
- Workspace Scan (ALWAYS)
- Codebase Analysis (CONDITIONAL - Brownfield only)
- Requirements Analysis (ALWAYS - Right-sized detail)
- User Stories (CONDITIONAL)
- Delivery Planning (ALWAYS)
- Solution Design (CONDITIONAL)
- Work Breakdown (CONDITIONAL)

---

## Workspace Scan (ALWAYS EXECUTE)

1. **MANDATORY**: Record the user's first request in audit.md, with the complete raw input
2. Load every step from `define/workspace-scan.md`
3. Run the workspace scan:
   - Look for an existing state.md (resume from it when found)
   - Scan the workspace for code that already exists
   - Decide whether the project is brownfield or greenfield
   - Look for existing codebase analysis artifacts
4. Pick the next phase: Codebase Analysis (when brownfield and no artifacts exist) OR Requirements Analysis
5. **MANDATORY**: Record the findings in audit.md
6. Show the completion message to the user (message formats are in workspace-scan.md)
7. Move on to the next phase automatically

## Codebase Analysis (CONDITIONAL - Brownfield Only)

**Execute IF**:
- An existing codebase is detected
- No earlier codebase analysis artifacts are found

**Skip IF**:
- The project is greenfield
- Earlier codebase analysis artifacts already exist

**Execution**:
1. **MANDATORY**: Record the start of codebase analysis in audit.md
2. Load every step from `define/codebase-analysis.md`
3. Run the codebase analysis:
   - Analyze every package and component
   - Write a business overview of the entire system that covers its business transactions
   - Write the architecture documentation
   - Write the code structure documentation
   - Write the API documentation
   - Write the component inventory
   - Write Interaction Diagrams that show how business transactions are carried out across components
   - Write the technology stack documentation
   - Write the dependencies documentation

4. **Wait for Explicit Approval**: Show the detailed completion message (its format is in codebase-analysis.md) - DO NOT PROCEED until the user confirms
5. **MANDATORY**: Record the user's reply in audit.md, with the complete raw input

## Requirements Analysis (ALWAYS EXECUTE - Right-Sized Detail)

**Always runs**, but the level of detail follows how clear and how complex the request is:
- **Lean**: a simple, clear request - only write down the intent check
- **Balanced**: ordinary complexity - collect functional and non-functional requirements
- **Thorough**: a complex, high-risk request - detailed requirements with traceability

**Execution**:
1. **MANDATORY**: Record any user input received during this phase in audit.md
2. Load every step from `define/requirements-analysis.md`
3. Run the requirements analysis:
   - Load the codebase analysis artifacts (when brownfield)
   - Analyze the user's request (intent check)
   - Decide how much requirements detail is needed
   - Carry out the requirements check
   - Ask clarifying questions (when needed)
   - Produce the requirements document
4. Work at the matching detail level (lean/balanced/thorough)
5. **Wait for Explicit Approval**: Use the approval format laid out in the detailed steps of requirements-analysis.md - DO NOT PROCEED until the user confirms
6. **MANDATORY**: Record the user's reply in audit.md, with the complete raw input

## User Stories (CONDITIONAL)

**INTELLIGENT ASSESSMENT**: Run a multi-factor analysis to decide whether user stories are worth producing:

**ALWAYS Execute IF** (High Priority Indicators):
- New features or functionality that users face
- Changes that touch user workflows or interactions
- Several kinds of users or personas are involved
- Complex business requirements that need acceptance criteria
- Collaboration across functions is required
- Changes to a customer-facing API or service
- New product capabilities or enhancements

**LIKELY Execute IF** (Medium Priority - Assess Complexity):
- Changes to existing user-facing features
- Backend changes with an indirect effect on user experience
- Integration work that affects user workflows
- Performance improvements users can see
- Security enhancements that touch user interactions
- Data model changes that affect user data or reports

**COMPLEXITY-BASED ASSESSMENT**: For medium priority cases, execute user stories when:
- The request spans several components or services
- The changes cover several user touchpoints
- The business logic is complex or has several scenarios
- The requirements are ambiguous in ways stories could clear up
- Several user journeys are affected
- The change carries significant business impact or risk

**SKIP ONLY IF** (Low Priority - Simple Cases):
- Pure internal refactoring with zero user impact
- Simple bug fixes whose scope is clear and isolated
- Infrastructure changes with no effect users can see
- Technical debt cleanup with no functional change
- Improvements to developer tooling or the build process
- Documentation-only updates

**ASSESSMENT CRITERIA**: When unsure, lean toward including user stories for:
- Requests that involve business stakeholders
- Changes that call for user acceptance testing
- Features that can be implemented in several ways
- Work that gains from a shared understanding across the team
- Projects where clear requirements are valuable

**ASSESSMENT PROCESS**: 
1. Analyze how complex and how wide the request is
2. Identify the user impact (direct or indirect)
3. Evaluate the business context and what stakeholders need
4. Weigh the benefits of team collaboration
5. Include stories by default for borderline cases

**Note**: When Requirements Analysis has run, the stories can refer to those requirements and build on them.

**User Stories has two parts inside one stage**:
1. **Part 1 - Planning**: Draft the story plan with questions, collect the answers, analyze them for ambiguities, get approval
2. **Part 2 - Generation**: Carry out the approved plan to produce the stories and personas

**Execution**:
1. **MANDATORY**: Record any user input received during this phase in audit.md
2. Load every step from `define/user-stories.md`
3. **MANDATORY**: Carry out the intelligent assessment (Step 1 in user-stories.md) to confirm that user stories are really needed
4. Load the codebase analysis artifacts (when brownfield)
5. When requirements exist, refer to them while writing stories
6. Work at the matching detail level (lean/balanced/thorough)
7. **PART 1 - Planning**: Draft the story plan with questions, wait for the user's answers, analyze them for ambiguities, get approval
8. **PART 2 - Generation**: Carry out the approved plan to produce the stories and personas
9. **Wait for Explicit Approval**: Use the approval format laid out in the detailed steps of user-stories.md - DO NOT PROCEED until the user confirms
10. **MANDATORY**: Record the user's reply in audit.md, with the complete raw input

## Delivery Planning (ALWAYS EXECUTE)

1. **MANDATORY**: Record any user input received during this phase in audit.md
2. Load every step from `define/delivery-planning.md`
3. **MANDATORY**: Load the output check rules from `common/output-checks.md`
4. Load all earlier context:
   - Codebase analysis artifacts (when brownfield)
   - Intent check
   - Requirements (when produced)
   - User stories (when produced)
5. Run the delivery planning:
   - Decide which phases to run
   - Decide the level of detail for each phase
   - Build a multi-package change sequence (when brownfield)
   - Produce the workflow visualization (CHECK the Mermaid syntax before writing it)
6. **MANDATORY**: Check all content before any file is created, following the output-checks.md rules
7. **Wait for Explicit Approval**: Present the recommendations in the wording of delivery-planning.md Step 9, stressing that the user may override them - DO NOT PROCEED until the user confirms
8. **MANDATORY**: Record the user's reply in audit.md, with the complete raw input

## Solution Design (CONDITIONAL)

**Execute IF**:
- New components or services are required
- Component methods and business rules must be defined
- A service layer must be designed
- Dependencies between components need clearing up

**Skip IF**:
- The changes stay inside existing component boundaries
- There are no new components or methods
- The work is purely implementation

**Execution**:
1. **MANDATORY**: Record any user input received during this phase in audit.md
2. Load every step from `define/solution-design.md`
3. Load the codebase analysis artifacts (when brownfield)
4. Work at the matching detail level (lean/balanced/thorough)
5. **Wait for Explicit Approval**: Show the detailed completion message (its format is in solution-design.md) - DO NOT PROCEED until the user confirms
6. **MANDATORY**: Record the user's reply in audit.md, with the complete raw input

## Work Breakdown (CONDITIONAL)

**Execute IF**:
- The system has to be split into several units of work
- Several services or modules are needed
- The system is complex enough to need a structured breakdown

**Skip IF**:
- There is a single simple unit
- No decomposition is needed
- The implementation is a straightforward single component

**Execution**:
1. **MANDATORY**: Record any user input received during this phase in audit.md
2. Load every step from `define/work-breakdown.md`
3. Load the codebase analysis artifacts (when brownfield)
4. Work at the matching detail level (lean/balanced/thorough)
5. **Wait for Explicit Approval**: Show the detailed completion message (its format is in work-breakdown.md) - DO NOT PROCEED until the user confirms
6. **MANDATORY**: Record the user's reply in audit.md, with the complete raw input

---

# DELIVER PHASE

**Purpose**: Detailed design, handling non-functional requirements, and implementation

**Focus**: Settle HOW to build it

**Stages in DELIVER PHASE**:
- Per-Unit Cycle (runs once for every unit):
  - Functional Design (CONDITIONAL, per-unit)
  - Non-Functional Requirements (CONDITIONAL, per-unit)
  - Non-Functional Requirements Design (CONDITIONAL, per-unit)
  - Infrastructure Design (CONDITIONAL, per-unit)
  - Implementation (ALWAYS, per-unit)
- Build and Verify (ALWAYS - after every unit is complete)

**Note**: Every unit is finished completely (design plus code) before the next unit begins.

---

## Per-Unit Cycle (Runs for Every Unit)

**For each unit of work, run the following stages one after another:**

### Functional Design (CONDITIONAL, per-unit)

**Execute IF**:
- New data models or schemas
- Complex business logic
- Business rules that need detailed design

**Skip IF**:
- Simple logic changes
- No new business logic

**Execution**:
1. **MANDATORY**: Record any user input received during this stage in audit.md
2. Load every step from `deliver/functional-design.md`
3. Run the functional design for this unit
4. **MANDATORY**: Present the fixed 2-option completion message defined in functional-design.md - DO NOT use improvised 3-option behavior
5. **Wait for Explicit Approval**: The user must pick either "REVISE" or "PROCEED TO NEXT STAGE" - DO NOT PROCEED until the user confirms
6. **MANDATORY**: Record the user's reply in audit.md, with the complete raw input

### Non-Functional Requirements (CONDITIONAL, per-unit)

**Execute IF**:
- Performance requirements are present
- Security matters need attention
- Scalability concerns are present
- A tech stack has to be selected

**Skip IF**:
- There are no non-functional requirements
- The tech stack is already settled

**Execution**:
1. **MANDATORY**: Record any user input received during this stage in audit.md
2. Load every step from `deliver/non-functional-requirements.md`
3. Run the non-functional assessment for this unit
4. **MANDATORY**: Present the fixed 2-option completion message defined in non-functional-requirements.md - DO NOT use improvised behavior
5. **Wait for Explicit Approval**: The user must pick either "REVISE" or "PROCEED TO NEXT STAGE" - DO NOT PROCEED until the user confirms
6. **MANDATORY**: Record the user's reply in audit.md, with the complete raw input

### Non-Functional Requirements Design (CONDITIONAL, per-unit)

**Execute IF**:
- Non-Functional Requirements was executed
- Non-functional patterns have to be built into the design

**Skip IF**:
- There are no non-functional requirements
- Non-Functional Requirements was skipped

**Execution**:
1. **MANDATORY**: Record any user input received during this stage in audit.md
2. Load every step from `deliver/non-functional-requirements-design.md`
3. Run the non-functional requirements design for this unit
4. **MANDATORY**: Present the fixed 2-option completion message defined in non-functional-requirements-design.md - DO NOT use improvised behavior
5. **Wait for Explicit Approval**: The user must pick either "REVISE" or "PROCEED TO NEXT STAGE" - DO NOT PROCEED until the user confirms
6. **MANDATORY**: Record the user's reply in audit.md, with the complete raw input

### Infrastructure Design (CONDITIONAL, per-unit)

**Execute IF**:
- Infrastructure services have to be mapped
- A deployment architecture is required
- Cloud resources have to be specified

**Skip IF**:
- There are no infrastructure changes
- Infrastructure is already defined

**Execution**:
1. **MANDATORY**: Record any user input received during this stage in audit.md
2. Load every step from `deliver/infrastructure-design.md`
3. Run the infrastructure design for this unit
4. **MANDATORY**: Present the fixed 2-option completion message defined in infrastructure-design.md - DO NOT use improvised behavior
5. **Wait for Explicit Approval**: The user must pick either "REVISE" or "PROCEED TO NEXT STAGE" - DO NOT PROCEED until the user confirms
6. **MANDATORY**: Record the user's reply in audit.md, with the complete raw input

### Implementation (ALWAYS EXECUTE, per-unit)

**Always runs for every unit**

**Implementation has two parts inside one stage**:
1. **Part 1 - Planning**: Draft a detailed implementation plan with explicit steps
2. **Part 2 - Generation**: Carry out the approved plan to produce code, tests and artifacts

**Execution**:
1. **MANDATORY**: Record any user input received during this stage in audit.md
2. Load every step from `deliver/implementation.md`
3. **PART 1 - Planning**: Draft the implementation plan with checkboxes and get the user's approval
4. **PART 2 - Generation**: Carry out the approved plan to produce the code for this unit
5. **MANDATORY**: Present the fixed 2-option completion message defined in implementation.md - DO NOT use improvised behavior
6. **Wait for Explicit Approval**: The user must pick either "REVISE" or "PROCEED TO NEXT STAGE" - DO NOT PROCEED until the user confirms
7. **MANDATORY**: Record the user's reply in audit.md, with the complete raw input

---

## Build and Verify (ALWAYS EXECUTE)

1. **MANDATORY**: Record any user input received during this phase in audit.md
2. Load every step from `deliver/build-and-verify.md`
3. Write thorough build and test instructions:
   - Build instructions that cover all units
   - Instructions for running the unit tests
   - Integration test instructions (testing how the units interact)
   - Performance test instructions (when relevant)
   - Further test instructions as required (contract tests, security tests, e2e tests)
4. Create the instruction files in the build-and-verify/ subfolder: build-instructions.md, unit-test-instructions.md, integration-test-instructions.md, performance-test-instructions.md, build-and-verify-summary.md
5. **Wait for Explicit Approval**: Ask: "**Build and verify instructions complete. Ready to move ahead to Operate stage?**" - DO NOT PROCEED until the user confirms
6. **MANDATORY**: Record the user's reply in audit.md, with the complete raw input

---

# OPERATE PHASE

**Purpose**: Placeholder for deployment and monitoring workflows that will come later

**Focus**: How to DEPLOY and RUN it (to be expanded in future)

**Stages in OPERATE PHASE**:
- Operate (PLACEHOLDER)

---

## Operate (PLACEHOLDER)

**Status**: For now this stage only holds a spot for future expansion.

The Operate stage is meant to cover, eventually:
- Planning and carrying out deployment
- Setting up monitoring and observability
- Procedures for responding to incidents
- Workflows for maintenance and support
- Checklists for production readiness

**Current State**: Every build and test activity is handled in the DELIVER phase.

## Core Principles

- **Flexible Execution**: Run only the stages that add value
- **Transparent Planning**: Always show the execution plan before starting
- **User Control**: The user may ask for stages to be included or left out
- **Progress Tracking**: Keep state.md up to date with the stages executed and skipped
- **Complete Audit Trail**: Record ALL user inputs and AI responses in audit.md with timestamps
  - **CRITICAL**: Capture the user's COMPLETE RAW INPUT exactly as it was given
  - **CRITICAL**: Never summarize or paraphrase the user's input in the audit record
  - **CRITICAL**: Record every interaction, not only the approvals
- **Quality Focus**: Complex changes get the full treatment, simple changes stay lean
- **Output Checks**: Always check content before creating a file, following the output-checks.md rules
- **NO IMPROVISED BEHAVIOR**: Deliver phases MUST use the fixed 2-option completion messages defined in their own rule files. DO NOT invent three-option menus or any other improvised navigation pattern.

## MANDATORY: Plan-Level Checkbox Enforcement

### MANDATORY RULES FOR PLAN EXECUTION
1. **NEVER finish any work without updating the plan checkboxes**
2. **IMMEDIATELY after finishing ANY step described in a plan file, mark that step [x]**
3. **This must happen in the SAME interaction in which the work is finished**
4. **NO EXCEPTIONS**: Every completed plan step MUST be tracked with a checkbox update

### Two-Level Checkbox Tracking System
- **Plan-Level**: Follow the detailed execution progress inside each stage
- **Stage-Level**: Follow the progress of the whole workflow in state.md
- **Update immediately**: Make all progress updates in the SAME interaction in which the work is finished

## Prompt Recording Requirements
- **MANDATORY**: Record EVERY user input (prompts, questions, replies) with a timestamp in audit.md
- **MANDATORY**: Capture the user's COMPLETE RAW INPUT exactly as it was given (never summarize)
- **MANDATORY**: Record every approval prompt with a timestamp before putting it to the user
- **MANDATORY**: Record every user reply with a timestamp after receiving it
- **CRITICAL**: ALWAYS append your changes by EDITING the audit.md file, and NEVER use tools or commands that overwrite its whole contents
- **CRITICAL**: NEVER use file writing tools or commands that overwrite the entire contents of audit.md, because that causes duplication
- Write timestamps in ISO 8601 format (YYYY-MM-DDTHH:MM:SSZ)
- Give the stage context in each entry

### Audit Log Format:
```markdown
## [Stage Name or Interaction Type]
**Timestamp**: [ISO timestamp]
**User Message**: "[Complete raw user input - never summarized]"
**Agent Reply**: "[The agent's reply or the action it took]"
**Context**: [Stage, action, or decision made]

---
```

### Correct Tool Usage for audit.md

[OK] CORRECT:

1. Read the audit.md file
2. Append to or edit the file to make your changes

[NO] WRONG:

1. Read the audit.md file
2. Overwrite audit.md completely with what you just read plus the new changes you wanted to add

## Folder Layout

```text
<WORKSPACE-ROOT>/                   # WARNING: APPLICATION CODE HERE
├── [project-specific structure]    # Differs per project (see implementation.md)
│
├── agentworks-docs/                # DOCUMENTATION ONLY
│   ├── define/                     # DEFINE PHASE
│   │   ├── plans/
│   │   ├── codebase-analysis/      # Brownfield only
│   │   ├── requirements/
│   │   ├── user-stories/
│   │   └── solution-design/
│   ├── deliver/                    # DELIVER PHASE
│   │   ├── plans/
│   │   ├── {unit-name}/
│   │   │   ├── functional-design/
│   │   │   ├── non-functional-requirements/
│   │   │   ├── non-functional-requirements-design/
│   │   │   ├── infrastructure-design/
│   │   │   └── code/               # Markdown summaries only
│   │   └── build-and-verify/
│   ├── operate/                    # OPERATE PHASE (placeholder)
│   ├── state.md
│   └── audit.md
```

**CRITICAL RULE**:
- Application code: workspace root (NEVER in agentworks-docs/)
- Documentation: agentworks-docs/ only
- Project structure: see implementation.md for patterns per project type
