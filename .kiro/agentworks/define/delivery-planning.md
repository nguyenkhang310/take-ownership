# Delivery Planning

**Purpose**: Decide which phases to run and produce a complete execution plan

**Always Execute**: This phase runs every time, once the requirements and scope are understood

## Step 1: Gather All Earlier Context

### 1.1 Load Codebase Analysis Artifacts (if brownfield)
- architecture.md
- component-inventory.md
- technology-stack.md
- dependencies.md

### 1.2 Load Requirements Analysis
- requirements.md (contains the intent check)
- requirement-verification-questions.md (including the answers given)

### 1.3 Load the User Stories (if they ran)
- stories.md
- personas.md

## Step 2: In-Depth Scope and Impact Analysis

**With the full context in hand (requirements + stories), carry out a detailed analysis:**

### 2.1 Detecting the Transformation Scope (Brownfield Only)

**IF brownfield project**, determine how far the transformation reaches:

#### Architectural Transformation
- A **single-component change** or an **architectural transformation**
- Whether it is **infrastructure** or **application** work
- **Shifts in deployment model** (Lambda→Container, EC2→Serverless, and similar)

#### Related Component Identification
For transformations, find:
- **Infrastructure code** requiring an update
- **CDK stacks** requiring changes
- **API Gateway** configurations
- **Load balancer** needs
- **Networking** changes that are needed
- **Monitoring and logging** adjustments

#### Cross-Package Impact
- **CDK infrastructure** packages to update
- **Shared models** whose versions must be raised
- **Client libraries** whose endpoints change
- **Test packages** requiring new scenarios

### 2.2 Change Impact Assessment

#### Impact Areas
1. **User-facing changes**: Does the experience of people using the product change?
2. **Structural changes**: Is the system architecture altered?
3. **Data model changes**: Are database schemas or data structures touched?
4. **API changes**: Are interfaces or contracts touched?
5. **NFR impact**: Are performance, security, or scalability touched?

#### Application Layer Impact (if applicable)
- **Code changes**: Fresh entry points, adapters, configuration
- **Dependencies**: Added libraries, framework changes
- **Configuration**: Environment variables and config files
- **Testing**: Unit and integration tests

#### Infrastructure Layer Impact (if applicable)
- **Deployment model**: Lambda→ECS, EC2→Fargate, and similar
- **Networking**: VPCs, security groups, and load balancers
- **Storage**: Persistent volumes and shared storage
- **Scaling**: Autoscaling rules, capacity estimates

#### Operations Layer Impact (if applicable)
- **Monitoring**: CloudWatch, custom metrics, and dashboards
- **Logging**: Aggregating logs, structured logs
- **Alerting**: Alarm setups and notification channels
- **Deployment**: CI/CD pipeline updates, rollback approaches

### 2.3 Mapping How Components Relate (Brownfield Only)

**IF brownfield project**, build a component dependency graph:

```markdown
## Component Relationships
- **Primary Component**: [Package being changed]
- **Infrastructure Components**: [CDK/Terraform packages]
- **Shared Components**: [Models, utilities, clients]
- **Dependent Components**: [Services that call this component]
- **Supporting Components**: [Monitoring, logging, deployment]
```

For each component involved, record:
- **Change Type**: Major, Minor, or Configuration-only
- **Change Reason**: Direct dependency, deployment model, or networking
- **Change Priority**: Critical, Important, Optional

### 2.4 Risk Assessment

Rate the level of risk:
1. **Low**: Contained change, simple rollback, familiar territory
2. **Medium**: Several components involved, rollback of middling difficulty, a few unknowns
3. **High**: Reaches across the whole system, rollback is intricate, many unknowns
4. **Critical**: Production depends on it, rollback is hard, uncertainty is large

## Step 3: Phase Determination

### 3.1 User Stories - Done Already, or Skip?
**Already executed**: Go on to the next determination
**Not executed - Execute IF**:
- Several user personas
- Effect on the user experience
- Acceptance criteria are required
- Collaboration across the team is needed

**Skip IF**:
- Refactoring internals only
- A bug fix whose reproduction is clear
- Paying down technical debt
- Changes to infrastructure

### 3.2 Solution Design - Execute IF:
- Components or services must be added
- Methods and business rules of components must be defined
- A service layer has to be designed
- Dependencies between components are unclear

**Skip IF**:
- Edits that stay inside current component boundaries
- No components or methods added
- Changes that are purely implementation

### 3.3 Work Breakdown - Execute IF:
- Newly introduced data models or schemas
- Changed APIs or additional endpoints
- Intricate algorithms or business logic
- Changes in state management
- Several packages need edits
- Infrastructure-as-code has to be updated

**Skip IF**:
- Minor logic tweaks
- Changes confined to the UI
- Updates to configuration
- Implementations with no complications

### 3.4 Non-Functional Implementation - Execute IF:
- Requirements about performance
- Security matters to address
- Concerns about scalability
- Monitoring or observability required

**Skip IF**:
- The NFR setup already in place is enough
- No additional NFR requirements
- Small changes that leave NFRs untouched

## Step 4: Note Flexible Detail

**See [detail-right-sizing.md](../common/detail-right-sizing.md) for the explanation of right-sized detail**

For every stage that will run:
- Each artifact defined for it gets produced
- The level of detail inside the artifacts flexes to the complexity of the problem
- The model picks the suitable detail based on what the problem looks like

## Step 5: Analyze Coordination Across Modules (Brownfield Only)

**IF brownfield with several modules/packages**, examine how they depend on each other and pick the most suitable update strategy:

### 5.1 Examine Module Dependencies
- Review dependency manifests and the dependencies declared by the build system
- Separate build-time dependencies from runtime ones
- Chart the API contracts and interfaces the modules share

### 5.2 Decide the Update Strategy
Using the dependency analysis, decide:
- **Update sequence**: Modules that dependencies force to be changed ahead of others
- **Parallelization opportunities**: Modules that are safe to change concurrently
- **Coordination requirements**: Compatible versions, API contracts, the order of deployment
- **Testing strategy**: Test each module alone or test them together
- **Rollback strategy**: How to recover when something breaks partway through the sequence

### 5.3 Record the Coordination Plan
```markdown
## Module Update Strategy
- **Update Approach**: [Sequential/Parallel/Hybrid]
- **Critical Path**: [Modules that block other updates]
- **Coordination Points**: [Shared APIs, infrastructure, data contracts]
- **Testing Checkpoints**: [When to validate integration]
```

For each affected module, determine:
- **Update priority**: Needs to go first versus can wait
- **Dependency constraints**: Its upstream needs and the modules relying on it
- **Change scope**: Major means breaking, Minor means compatible, Patch means fixes

## Step 6: Build the Workflow Visualization

Produce a Mermaid flowchart that shows:
- All phases, laid out in sequence
- Whether each conditional phase is marked EXECUTE or SKIP
- Styling that fits the state of each phase

**Styling rules** (append after the flowchart):
```
style WS fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
style IMPL fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
style BV fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
style US fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000

linkStyle default stroke:#333,stroke-width:2px
```

**Style Guidelines**:
- Completed/Always execute: `fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff` (Material Green, white text)
- Conditional EXECUTE: `fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000` (Material Orange, black text)
- Conditional SKIP: `fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000` (Material Gray, black text)
- Start/End: `fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000` (Material Purple, black text)
- Phase containers: paler Material tints (DEFINE: #BBDEFB, DELIVER: #C8E6C9, OPERATE: #FFF59D)

## Step 7: Write the Execution Plan Document

Create `agentworks-docs/define/plans/execution-plan.md`:

```markdown
# Execution Plan

## Detailed Analysis Summary

### Transformation Scope (Brownfield Only)
- **Transformation Type**: [Single component/Architectural/Infrastructure]
- **Primary Changes**: [Description]
- **Related Components**: [List]

### Change Impact Assessment
- **User-facing changes**: [Yes/No - Description]
- **Structural changes**: [Yes/No - Description]
- **Data model changes**: [Yes/No - Description]
- **API changes**: [Yes/No - Description]
- **NFR impact**: [Yes/No - Description]

### Component Relationships (Brownfield Only)
[Component dependency graph]

### Risk Assessment
- **Risk Level**: [Low/Medium/High/Critical]
- **Rollback Complexity**: [Easy/Moderate/Difficult]
- **Testing Complexity**: [Simple/Moderate/Complex]

## Workflow Visualization

```mermaid
flowchart TD
    Start(["User Request"])
    
    subgraph DEFINE["DEFINE PHASE"]
        WS["Workspace Scan<br/><b>STATUS</b>"]
        CA["Codebase Analysis<br/><b>STATUS</b>"]
        RA["Requirements Analysis<br/><b>STATUS</b>"]
        US["User Stories<br/><b>STATUS</b>"]
        DP["Delivery Planning<br/><b>STATUS</b>"]
        SolDesign["Solution Design<br/><b>STATUS</b>"]
        WorkBrk["Work Breakdown<br/>(Planning + Generation)<br/><b>STATUS</b>"]
    end
    
    subgraph DELIVER["DELIVER PHASE"]
        FD["Functional Design<br/><b>STATUS</b>"]
        NFRQ["Non-Functional Requirements<br/><b>STATUS</b>"]
        NFRDS["Non-Functional Requirements Design<br/><b>STATUS</b>"]
        ID["Infrastructure Design<br/><b>STATUS</b>"]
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
    
    %% Replace STATUS with COMPLETED, SKIP, EXECUTE as appropriate
    %% Apply styling based on status
```

**Note**: Substitute each STATUS placeholder with the actual phase state (COMPLETED/SKIP/EXECUTE) and style the node to match

## Phases to Execute

### DEFINE PHASE
- [x] Workspace Scan (COMPLETED)
- [x] Codebase Analysis (COMPLETED/SKIPPED)
- [x] Requirements Analysis (COMPLETED)
- [x] User Stories (COMPLETED/SKIPPED)
- [x] Execution Plan (IN PROGRESS)
- [ ] Solution Design - [EXECUTE/SKIP]
  - **Rationale**: [Why executing or skipping]
- [ ] Work Breakdown - [EXECUTE/SKIP]
  - **Rationale**: [Why executing or skipping]

### DELIVER PHASE
- [ ] Functional Design - [EXECUTE/SKIP]
  - **Rationale**: [Why executing or skipping]
- [ ] Non-Functional Requirements - [EXECUTE/SKIP]
  - **Rationale**: [Why executing or skipping]
- [ ] Non-Functional Requirements Design - [EXECUTE/SKIP]
  - **Rationale**: [Why executing or skipping]
- [ ] Infrastructure Design - [EXECUTE/SKIP]
  - **Rationale**: [Why executing or skipping]
- [ ] Implementation - EXECUTE (ALWAYS)
  - **Rationale**: Planning the implementation and writing the code is needed
- [ ] Build and Verify - EXECUTE (ALWAYS)
  - **Rationale**: Building, testing, and verifying is required

### OPERATE PHASE
- [ ] Operate - PLACEHOLDER
  - **Rationale**: Deployment and monitoring workflows still to come

## Package Change Sequence (Brownfield Only)
[If it applies, give the order of package updates along with their dependencies]

## Estimated Timeline
- **Total Phases**: [Number]
- **Estimated Duration**: [Time estimate]

## Success Criteria
- **Primary Goal**: [Main objective]
- **Key Deliverables**: [List]
- **Quality Gates**: [List]

[IF brownfield]
- **Integration Testing**: Every component functioning as a whole
- **Operational Readiness**: Monitoring, logging, and alerting in place
```

## Step 8: Initialize State Tracking

Update `agentworks-docs/state.md`:

```markdown
# AgentWorks State Tracking

## Project Details
- **Project Kind**: [Greenfield/Brownfield]
- **Started On**: [ISO timestamp]
- **Active Stage**: DEFINE - Delivery Planning

## Execution Plan Summary
- **Total Stages**: [Number]
- **Stages to Execute**: [List]
- **Stages to Skip**: [List with reasons]

## Stage Tracker

### DEFINE PHASE
- [x] Workspace Scan
- [x] Codebase Analysis (if applicable)
- [x] Requirements Analysis
- [x] User Stories (if applicable)
- [x] Delivery Planning
- [ ] Solution Design - [EXECUTE/SKIP]
- [ ] Work Breakdown - [EXECUTE/SKIP]

### DELIVER PHASE
- [ ] Functional Design - [EXECUTE/SKIP]
- [ ] Non-Functional Requirements - [EXECUTE/SKIP]
- [ ] Non-Functional Requirements Design - [EXECUTE/SKIP]
- [ ] Infrastructure Design - [EXECUTE/SKIP]
- [ ] Implementation - EXECUTE
- [ ] Build and Verify - EXECUTE

### OPERATE PHASE
- [ ] Operate - PLACEHOLDER

## Current Status
- **Lifecycle Phase**: DEFINE
- **Active Stage**: Delivery Planning Complete
- **Next Stage**: [Next stage to execute]
- **Status**: Ready to move ahead
```

## Step 9: Show the Plan to the User

```markdown
# Delivery Planning Complete

I've put together a full execution plan built on:
- Your request: [Summary]
- Existing system: [Summary if brownfield]
- Requirements: [Summary if executed]
- User stories: [Summary if executed]

**Detailed Analysis**:
- Risk level: [Level]
- Impact: [Summary of key impacts]
- Components affected: [List]

**Recommended Execution Plan**:

I recommend executing [X] stages:

**DEFINE PHASE:**
1. [Stage name] - *Rationale:* [Why executing]
2. [Stage name] - *Rationale:* [Why executing]
...

**DELIVER PHASE:**
3. [Stage name] - *Rationale:* [Why executing]
4. [Stage name] - *Rationale:* [Why executing]
...

I recommend skipping [Y] stages:

**DEFINE PHASE:**
1. [Stage name] - *Rationale:* [Why skipping]
2. [Stage name] - *Rationale:* [Why skipping]
...

**DELIVER PHASE:**
3. [Stage name] - *Rationale:* [Why skipping]
4. [Stage name] - *Rationale:* [Why skipping]
...

[IF brownfield with multiple packages]
**Recommended Package Update Sequence**:
1. [Package] - [Reason]
2. [Package] - [Reason]
...

**Estimated Timeline**: [Duration]

> **<u>**REVIEW NEEDED:**</u>**  
> Please inspect the execution plan at: `agentworks-docs/define/plans/execution-plan.md`

> **<u>**WHAT COMES NEXT?**</u>**
>
> **Your options:**
>
> **REVISE** - Request edits to the execution plan if required
> [IF any stages are skipped:]
> **ADD SKIPPED STAGES** - Choose to include stages currently marked as SKIP
> **APPROVE AND PROCEED** - Approve plan and move on to **[Next Stage Name]**
```

## Step 10: Act on the User's Response

- **If approved**: Continue with the following stage of the execution plan
- **If changes requested**: Revise the execution plan, then ask for confirmation once more
- **If the user wants stages forced in or out**: Rework the plan to reflect that

## Step 11: Log Interaction

Record in `agentworks-docs/audit.md`:

```markdown
## Delivery Planning - Approval
**Timestamp**: [ISO timestamp]
**Agent Prompt**: "Shall we move ahead with this plan?"
**User Reply**: "[User's COMPLETE RAW response]"
**Status**: [Approved/Changes Requested]
**Context**: Workflow plan created with [X] stages to execute

---
```
