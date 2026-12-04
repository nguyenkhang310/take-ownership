# Work Breakdown - Detailed Steps

## Overview
This stage breaks the system down into workable units of work, delivered as two connected parts:
- **Part 1 - Planning**: Write the decomposition plan with its questions, collect the answers, screen them for ambiguities, secure approval
- **Part 2 - Generation**: Execute the approved plan, producing the unit artifacts

**DEFINITION**: A unit of work is a logical bundle of stories assembled for the sake of development. With microservices, every unit becomes a service that can be deployed on its own. With a monolith, there is one unit, standing for the entire application and divided into logical modules.

**Terminology**: Use "Service" when a component deploys independently, "Module" for a logical grouping within a service, and "Unit of Work" when speaking in the planning context.

## Prerequisites
- Workspace Scan has to be complete
- Requirements Analysis is advisable (it provides the functional scope)
- User Stories are advisable (stories get mapped to units)
- The Solution Design stage is REQUIRED (it settles components, methods, and services)
- The execution plan has to indicate that the Design stage ought to run

---

# PART 1: PLANNING

## Step 1: Create Unit of Work Plan
- Draft a plan, with checkboxes [], that divides the system into units of work
- Keep its focus on carving the system into development units of manageable size
- Every step and sub-step carries its own checkbox []

## Step 2: Put the Mandatory Unit Artifacts in the Plan
**ALWAYS** list these mandatory artifacts in the unit plan:
- [ ] Generate `agentworks-docs/define/solution-design/unit-of-work.md` holding unit definitions and responsibilities
- [ ] Generate `agentworks-docs/define/solution-design/unit-of-work-dependency.md` with dependency matrix
- [ ] Generate `agentworks-docs/define/solution-design/unit-of-work-story-map.md` mapping stories to units
- [ ] **Greenfield only**: Describe the code organization strategy inside `unit-of-work.md` (structure patterns are in implementation.md)
- [ ] Check unit boundaries and dependencies
- [ ] Make certain every story belongs to a unit

## Step 3: Write Questions Suited to the Context
**DIRECTIVE**: Study the requirements, stories, and solution design closely and locate ALL areas where clarifying would improve how well the system is decomposed. Ask readily, so no concern about decomposition goes unaddressed.

**CRITICAL**: Treat asking as the default whenever ANY ambiguity or gap could influence unit boundaries or the quality of the decomposition. A surplus of questions beats faulty assumptions on how the system should be divided.

**MANDATORY**: Go through ALL of the categories below, posing focused questions on each. Judge whether a category applies from what the requirements, stories, and solution design show -- never leave a category out without stating a reason:

- EMBED questions with the [Response]: tag format
- Target ANY ambiguity, gap in information, or area that needs clarifying
- Ask whenever the user's input could sharpen a decomposition decision
- **When in doubt, ask the question** - overconfidence results in badly drawn unit boundaries

**Question categories to weigh** (take ALL categories into account):
- **Story Grouping** - Probe the grouping strategy, which stories belong together, and ways to cluster them logically
- **Dependencies** - Probe how units integrate, which resources they share, and how units talk to each other
- **Team Alignment** - Probe how teams are organized, who owns what, and how they collaborate
- **Technical Considerations** - Probe scalability or deployment needs that could vary from unit to unit
- **Business Domain** - Probe where domains end, bounded contexts, and fit with business capabilities
- **Code Organization (Greenfield multi-unit only)** - Probe preferences for the deployment model and the directory layout

## Step 4: Store UOW Plan
- Write it to `agentworks-docs/define/plans/unit-of-work-plan.md`
- Keep every [Response]: tag in it so the user has a place to answer
- Verify that the plan covers each aspect of splitting up the system

## Step 5: Ask the User for Input
- Instruct the user to complete the [Response]: tags directly in the plan document
- Point out how important the decomposition decisions are
- Explain plainly how to fill in the [Response]: tags

## Step 6: Gather the Answers
- Hold until the user has answered each question via the [Response]: tags in the document
- Do not continue before ALL [Response]: tags are filled in
- Review the document to make sure none of the [Response]: tags is blank

## Step 7: ANALYZE ANSWERS (MANDATORY)
Before continuing, you MUST read each user answer with care and check for:
- **Vague or ambiguous responses**: such as "mix of", "somewhere between", "not sure", "depends"
- **Undefined criteria or terms**: Concepts mentioned with no clear definition
- **Contradictory answers**: Replies that clash with one another
- **Missing generation details**: Replies offering no concrete direction
- **Answers that combine options**: Replies blending several approaches while giving no rule for choosing

## Step 8: MANDATORY Follow-up Questions
If the analysis in step 7 finds ANY ambiguous answer, you MUST:
- Add focused follow-up questions to the plan document, each with a [Response]: tag
- DO NOT proceed to approval while any ambiguity remains
- Required follow-ups follow these example patterns:
  - "Your answer was 'mix of A and B' - which concrete criteria decide when A applies and when B does?"
  - "Your answer was 'somewhere between A and B' - could you spell out precisely what that middle ground is?"
  - "Your answer was 'not sure' - which extra details would let you decide?"
  - "Your answer was 'depends on complexity' - how are the complexity levels defined?"

## Step 9: Request Approval
- Ask: "**Unit of work plan complete. Review the plan in agentworks-docs/define/plans/unit-of-work-plan.md. Ready to move ahead to generation?**"
- DO NOT PROCEED until the user confirms

## Step 10: Log Approval
- Write the prompt and the reply to audit.md, each with a timestamp
- Use ISO 8601 for timestamps
- Include the approval prompt in its entirety

## Step 11: Update Progress
- Flag Work Breakdown Part 1 (Planning) as complete in state.md
- Bring the "Current Status" section up to date
- Prepare for the hand-off to Work Breakdown Part 2 (Generation)

---

# PART 2: GENERATION

## Step 12: Load Unit of Work Plan
- [ ] Read the whole plan in `agentworks-docs/define/plans/unit-of-work-plan.md`
- [ ] Locate the next step not yet done (the first [ ] checkbox)
- [ ] Bring in the context and requirements needed for that step

## Step 13: Execute Current Step
- [ ] Carry out precisely what the current step lays out
- [ ] Create the unit artifacts the plan calls for
- [ ] Keep to the decomposition approach approved in Planning
- [ ] Use the criteria and boundaries stated in the plan

## Step 14: Update Progress
- [ ] Tick the completed step as [x] in the unit of work plan
- [ ] Bring the current status in `agentworks-docs/state.md` up to date
- [ ] Persist all the artifacts created

## Step 15: Continue or Complete
- [ ] While steps remain, return to Step 12
- [ ] Once all steps are done, verify that the units are prepared for the design stages
- [ ] Flag the Work Breakdown stage as complete

## Step 16: Show the Completion Message

```markdown
# Work Breakdown Complete

[AI-generated summary of units and decomposition created in bullet points]

> **<u>**REVIEW NEEDED:**</u>**  
> Please inspect the work breakdown artifacts at: `agentworks-docs/define/solution-design/`

> **<u>**WHAT COMES NEXT?**</u>**
>
> **Your options:**
>
> **REVISE** - Request edits to the work breakdown if required
> **APPROVE AND PROCEED** - Approve units and move on to **DELIVER PHASE**
```

## Step 17: Hold for Explicit Approval
- Do not go further before the user explicitly approves the work breakdown
- Approval must be clear and leave no doubt
- Should the user request changes, update the units and go through approval again

## Step 18: Record Approval Response
- Write the user's approval reply, plus a timestamp, to `agentworks-docs/audit.md`
- Reproduce the reply word for word
- Mark the approval status in plain terms

## Step 19: Update Progress
- Flag the Work Breakdown stage as complete in `agentworks-docs/state.md`
- Bring the "Current Status" section up to date
- Prepare for the hand-off to the DELIVER PHASE

---

## Critical Rules

### Planning Phase Rules
- Generate ONLY questions relevant to the context
- Give every question the [Response]: tag format
- Screen all answers for ambiguities before continuing
- Clear up ALL ambiguities with follow-up questions
- Get the user's explicit approval ahead of generation

### Generation Phase Rules
- **NO HARDCODED LOGIC**: Perform only what the unit of work plan says
- **FOLLOW PLAN EXACTLY**: Never stray from the sequence of steps
- **UPDATE CHECKBOXES**: Tick [x] the moment a step is done
- **USE APPROVED APPROACH**: Hold to the decomposition methodology selected in Planning
- **VERIFY COMPLETION**: Make sure all unit artifacts are finished before continuing

## Completion Criteria
- All planning questions are answered and the ambiguities cleared
- The plan carries the user's approval
- Each step of the unit of work plan is ticked [x]
- All unit artifacts exist as the plan prescribes:
  - `unit-of-work.md`, containing unit definitions
  - `unit-of-work-dependency.md`, containing a dependency matrix
  - `unit-of-work-story-map.md`, containing story mappings
- The units have been checked and are prepared for per-unit design stages
