# Non-Functional Requirements Design

## Prerequisites
- The unit's Non-Functional Requirements must be finished beforehand
- Its non-functional requirements artifacts must be on hand
- The execution plan must flag Non-Functional Requirements Design as a stage that should run

## Overview
Work the non-functional requirements into the unit's design by means of patterns and logical components.

## Steps to Execute

### Step 1: Analyze Non-Functional Requirements
- Load the non-functional requirements found in `agentworks-docs/deliver/{unit-name}/non-functional-requirements/`
- Confirm that you grasp what is needed for scalability, performance, availability, and security

### Step 2: Create Non-Functional Requirements Design Plan
- Draft a plan for the non-functional design, with checkboxes []
- Build the plan around design patterns and logical components
- Every plan step should get a checkbox []

### Step 3: Generate Context-Appropriate Questions
**DIRECTIVE**: Study the non-functional requirements to locate ALL places where an answer from the user would improve the non-functional design. Be proactive in raising questions so no part of the design is left unexamined.

**CRITICAL**: Treat asking as the default whenever ANY ambiguity or gap could bear on the quality of the non-functional design. Surplus questions cost less than building on mistaken beliefs about non-functional patterns.

**MANDATORY**: Go through ALL of the categories below and put focused questions to the user on each one. Judge whether a category is relevant from what the non-functional requirements show -- do not leave out a category without an explicit justification:

- EMBED the questions inside the plan, written with the [Response]: tag format
- Target ANY ambiguity, missing information, or topic that needs to be clarified
- Add a question at every point where the user's input would strengthen a pattern or component decision
- **When in doubt, ask the question** - being overconfident gives weak non-functional designs

**Question categories to evaluate** (cover ALL categories):
- **Resilience Patterns** - Probe the approach to fault tolerance, how retries are done, and what is expected when recovering from failure
- **Scalability Patterns** - Probe the mechanisms for scaling, the limits of load, and projected growth
- **Performance Patterns** - Probe how optimization will be approached, latency goals, and throughput needs
- **Security Patterns** - Probe the way security is put in place, the threat model, and limits set by compliance
- **Logical Components** - Probe the infrastructure components involved (queues, caches, circuit breakers, etc.) and how they fit together

### Step 4: Store Plan
- Store the plan at `agentworks-docs/deliver/plans/{unit-name}-non-functional-requirements-design-plan.md`
- Keep every [Response]: tag in place so the user has somewhere to give input

### Step 5: Collect and Analyze Answers
- Hold until the user has completed every [Response]: tag
- Scan the responses for vague or ambiguous content
- Append follow-up questions if they are needed

### Step 6: Generate Non-Functional Requirements Design Artifacts
- Write `agentworks-docs/deliver/{unit-name}/non-functional-requirements-design/non-functional-patterns.md`
- Write `agentworks-docs/deliver/{unit-name}/non-functional-requirements-design/logical-components.md`

### Step 7: Present Completion Message
- Present the completion message in this layout:
     1. **Completion Announcement** (mandatory): Always begin the message with this:

```markdown
# Non-Functional Requirements Design Complete - [unit-name]
```

     2. **AI Summary** (optional): Provide a bullet-point summary, structured, of the non-functional requirements design
        - Format: "Non-functional requirements design has incorporated [description]:"
        - Name the main design patterns that were applied (bullet points)
        - State the logical components and infrastructure elements
        - Cover which resilience, scalability, and performance patterns were applied
        - DO NOT put any workflow instructions in it, such as "before we proceed", "let me know", "please review" or "proceed to next phase"
        - Keep it factual and about the content only
     3. **Formatted Workflow Message** (mandatory): Always end the message with exactly this format:

```markdown
> **<u>**REVIEW NEEDED:**</u>**  
> Please inspect the non-functional requirements design at: `agentworks-docs/deliver/[unit-name]/non-functional-requirements-design/`



> **<u>**WHAT COMES NEXT?**</u>**
>
> **Your options:**
>
> **REVISE** - Request edits to the non-functional requirements design based on your review  
> **PROCEED TO NEXT STAGE** - Approve non-functional requirements design and move on to **[next-stage-name]**

---
```

### Step 8: Wait for Explicit Approval
- Do not move forward before the user gives explicit approval of the non-functional requirements design
- That approval must be plain and unambiguous
- If the user requests changes, revise the design and go through the approval process once more

### Step 9: Record Approval and Update Progress
- Write the approval to audit.md, with a timestamp
- Capture the user's approval reply, also timestamped
- Tick the Non-Functional Requirements Design stage as complete in state.md
