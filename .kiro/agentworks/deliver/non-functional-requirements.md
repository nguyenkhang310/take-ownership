# Non-Functional Requirements

## Prerequisites
- The unit's Functional Design must be finished beforehand
- Its functional design artifacts must be on hand
- The execution plan must flag Non-Functional Requirements as a stage that should run

## Overview
Define what the unit needs non-functionally and settle on its technology stack.

## Steps to Execute

### Step 1: Analyze Functional Design
- Load the functional design artifacts found in `agentworks-docs/deliver/{unit-name}/functional-design/`
- Confirm that you grasp the complexity of the business logic and the demands it places

### Step 2: Create Non-Functional Requirements Plan
- Draft a plan for the non-functional assessment, with checkboxes []
- Build the plan around scalability, performance, availability, security
- Every plan step should get a checkbox []

### Step 3: Generate Context-Appropriate Questions
**DIRECTIVE**: Study the functional design to locate ALL places where clearing up a non-functional point would lift system quality and sharpen architecture decisions. Be proactive in raising questions so no non-functional topic goes unexamined.

**CRITICAL**: Treat asking as the default whenever ANY ambiguity or gap could bear on system quality. Surplus questions cost less than building on mistaken non-functional guesses.

- EMBED the questions inside the plan, written with the [Response]: tag format
- Target ANY ambiguity, missing information, or topic that needs to be clarified
- Add a question at every point where the user's input would strengthen non-functional and tech stack decisions
- **When in doubt, ask the question** - being overconfident erodes system quality

**Question categories to evaluate** (cover ALL categories):
- **Scalability Requirements** - Probe the load expected, how growth will look, what triggers scaling, and capacity planning
- **Performance Requirements** - Probe target response times, throughput, latency, and performance benchmarks
- **Availability Requirements** - Probe expected uptime, disaster recovery, failover, and continuity of the business
- **Security Requirements** - Probe protection of data, compliance duties, authentication, authorization, and threat models
- **Tech Stack Selection** - Probe preferred technologies, limits, systems already in place, and what integration demands
- **Reliability Requirements** - Probe how errors are handled, tolerance of faults, monitoring, and alerting
- **Maintainability Requirements** - Probe quality of code, documentation, testing, and operational concerns
- **Usability Requirements** - Probe the user experience, accessibility, and what the interface needs

### Step 4: Store Plan
- Store the plan at `agentworks-docs/deliver/plans/{unit-name}-non-functional-requirements-plan.md`
- Keep every [Response]: tag in place so the user has somewhere to give input

### Step 5: Collect and Analyze Answers
- Hold until the user has completed every [Response]: tag
- **MANDATORY**: Go through ALL responses attentively and spot any that are vague or ambiguous
- **CRITICAL**: Append follow-up questions for ANY unclear response - do not continue while any ambiguity is left
- Be alert to replies like "typical", "standard", "somewhere between", "mix of", "not sure", "maybe", "depends"
- Set up a clarification questions file the moment ANY ambiguity turns up
- **Do not move on until ALL ambiguities are settled**

### Step 6: Generate Non-Functional Requirements Artifacts
- Write `agentworks-docs/deliver/{unit-name}/non-functional-requirements/non-functional-requirements.md`
- Write `agentworks-docs/deliver/{unit-name}/non-functional-requirements/tech-stack-decisions.md`

### Step 7: Present Completion Message
- Present the completion message in this layout:
     1. **Completion Announcement** (mandatory): Always begin the message with this:

```markdown
# Non-Functional Requirements Complete - [unit-name]
```

     2. **AI Summary** (optional): Provide a bullet-point summary, structured, of the non-functional requirements
        - Format: "Non-functional requirements assessment has identified [description]:"
        - Name the main scalability, performance, and availability requirements (as bullets)
        - State the security and compliance requirements found
        - Cover the tech stack decisions along with why they were made
        - DO NOT put any workflow instructions in it, such as "before we proceed", "let me know", "please review" or "proceed to next phase"
        - Keep it factual and about the content only
     3. **Formatted Workflow Message** (mandatory): Always end the message with exactly this format:

```markdown
> **<u>**REVIEW NEEDED:**</u>**  
> Please inspect the non-functional requirements at: `agentworks-docs/deliver/[unit-name]/non-functional-requirements/`



> **<u>**WHAT COMES NEXT?**</u>**
>
> **Your options:**
>
> **REVISE** - Request edits to the non-functional requirements based on your review  
> **PROCEED TO NEXT STAGE** - Approve non-functional requirements and move on to **[next-stage-name]**

---
```

### Step 8: Wait for Explicit Approval
- Do not move forward before the user gives explicit approval of the non-functional requirements
- That approval must be plain and unambiguous
- If the user requests changes, revise the requirements and go through the approval process once more

### Step 9: Record Approval and Update Progress
- Write the approval to audit.md, with a timestamp
- Capture the user's approval reply, also timestamped
- Tick the Non-Functional Requirements stage as complete in state.md
