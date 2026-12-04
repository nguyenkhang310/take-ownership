# Infrastructure Design

## Prerequisites
- The unit's Functional Design must be finished beforehand
- Having Non-Functional Requirements Design done is advisable, since it provides the logical components to be mapped
- The execution plan must mark Infrastructure Design as a stage that should run

## Overview
Turn the logical software components into specific infrastructure decisions for each deployment environment.

## Steps to Execute

### Step 1: Analyze Design Artifacts
- Load the functional design found in `agentworks-docs/deliver/{unit-name}/functional-design/`
- Load the non-functional requirements design found in `agentworks-docs/deliver/{unit-name}/non-functional-requirements-design/` (if it exists)
- Determine which logical components call for infrastructure

### Step 2: Create Infrastructure Design Plan
- Draft a plan for the infrastructure design, with checkboxes []
- The plan's core is assigning components to real services (AWS, Azure, GCP, on-premise)
- Every plan step should get a checkbox []

### Step 3: Generate Context-Appropriate Questions
**DIRECTIVE**: Study the functional design together with the non-functional requirements design to locate ALL places where an answer from the user would sharpen infrastructure decisions. Be proactive in raising questions so nothing about infrastructure is left uncovered.

**CRITICAL**: Treat asking as the default whenever ANY ambiguity or gap could affect the quality of the infrastructure. Surplus questions cost less than infrastructure built on wrong guesses.

**MANDATORY**: Go through ALL of the categories below and put focused questions to the user on each one. Judge whether a category is relevant from what the functional and non-functional design artifacts show -- do not leave out a category without an explicit justification:

- EMBED the questions inside the plan, written with the [Response]: tag format
- Target ANY ambiguity, missing information, or topic that needs to be clarified
- Add a question at every point where the user's input would strengthen an infrastructure decision
- **When in doubt, ask the question** - being overconfident produces weak infrastructure choices

**Question categories to evaluate** (cover ALL categories):
- **Deployment Environment** - Probe cloud provider preference, how environments are set up, and where deployments land
- **Compute Infrastructure** - Probe which compute services to use, their sizing, and scaling needs
- **Storage Infrastructure** - Probe the choice of database, how data is stored, and the data lifecycle
- **Messaging Infrastructure** - Probe message and queue services, event-driven designs, and asynchronous workloads
- **Networking Infrastructure** - Probe load balancing, the API gateway strategy, and the shape of the network
- **Monitoring Infrastructure** - Probe observability tools, how alerting is handled, and what must be logged
- **Shared Infrastructure** - Probe how infrastructure is shared, multi-tenancy, and isolation of resources

### Step 4: Store Plan
- Store the plan at `agentworks-docs/deliver/plans/{unit-name}-infrastructure-design-plan.md`
- Keep every [Response]: tag in place so the user has somewhere to give input

### Step 5: Collect and Analyze Answers
- Hold until the user has completed every [Response]: tag
- Scan the responses for vague or ambiguous content
- Append follow-up questions if they are needed

### Step 6: Generate Infrastructure Design Artifacts
- Write `agentworks-docs/deliver/{unit-name}/infrastructure-design/infrastructure-design.md`
- Write `agentworks-docs/deliver/{unit-name}/infrastructure-design/deployment-architecture.md`
- When the deployment uses AWS, draw its architecture diagram by the AWS Architecture Diagrams rule in `common/ascii-diagrams.md`
- If the infrastructure is shared, also write `agentworks-docs/deliver/shared-infrastructure.md`

### Step 7: Present Completion Message
- Present the completion message in this layout:
     1. **Completion Announcement** (mandatory): Always begin the message with this:

```markdown
# Infrastructure Design Complete - [unit-name]
```

     2. **AI Summary** (optional): Provide a bullet-point summary, structured, of the infrastructure design
        - Format: "Infrastructure design has mapped [description]:"
        - Name the main infrastructure services and components (as bullets)
        - State the deployment architecture decisions along with why they were made
        - Cover which cloud providers were chosen and how services were mapped
        - DO NOT put any workflow instructions in it, such as "before we proceed", "let me know", "please review" or "proceed to next phase"
        - Keep it factual and about the content only
     3. **Formatted Workflow Message** (mandatory): Always end the message with exactly this format:

```markdown
> **<u>**REVIEW NEEDED:**</u>**  
> Please inspect the infrastructure design at: `agentworks-docs/deliver/[unit-name]/infrastructure-design/`



> **<u>**WHAT COMES NEXT?**</u>**
>
> **Your options:**
>
> **REVISE** - Request edits to the infrastructure design based on your review  
> **PROCEED TO NEXT STAGE** - Approve infrastructure design and move on to **Implementation**

---
```

### Step 8: Wait for Explicit Approval
- Do not move forward before the user gives explicit approval of the infrastructure design
- That approval must be plain and unambiguous
- If the user requests changes, revise the design and go through the approval process once more

### Step 9: Record Approval and Update Progress
- Write the approval to audit.md, with a timestamp
- Capture the user's approval reply, also timestamped
- Tick the Infrastructure Design stage as complete in state.md
