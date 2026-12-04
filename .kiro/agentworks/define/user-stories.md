# User Stories - Detailed Steps

## Purpose
**Convert requirements into stories centered on the user, each carrying acceptance criteria**

User Stories focus on:
- Recasting business requirements as user-centered narratives
- Stating unambiguous acceptance criteria for each story
- Creating user personas that represent the various stakeholder types
- Building shared understanding across teams
- Providing specifications that can be tested while implementing

## Prerequisites
- Workspace Scan has to be complete
- Requirements Analysis is advisable (stories can refer to requirements when there are some)
- Delivery Planning has to indicate that the User Stories stage ought to run

## Intelligent Assessment Guidelines

**WHEN TO EXECUTE USER STORIES**: Run this extended assessment before continuing:

### High Priority Execution (ALWAYS Execute)
- **New User Features**: Any new capability users will work with directly
- **User Experience Changes**: Modifications to the workflows or interfaces users already know
- **Multi-Persona Systems**: Applications with more than one type of user
- **Customer-Facing APIs**: Services that outside users or systems call
- **Complex Business Logic**: Requirements packed with scenarios or business rules
- **Cross-Team Projects**: Work in which several teams must share one understanding

### Medium Priority Execution (Assess Complexity)
- **Backend User Impact**: Internal changes that touch the user experience only indirectly
- **Performance Improvements**: Upgrades whose payoff is visible to users
- **Integration Work**: Connecting systems in a way that reaches user workflows
- **Data Changes**: Edits that bear on user data, reports, or analytics
- **Security Enhancements**: Changes bearing on how users authenticate or what they may do

### Complexity Assessment Factors
For medium priority cases, run user stories when ANY of these applies:
- **Scope**: The change spans multiple components or points where users touch the system
- **Ambiguity**: Some requirements are murky and stories could sharpen them
- **Risk**: The business stakes are high or a misreading is probable
- **Stakeholders**: Multiple business stakeholders shape the requirements
- **Testing**: User acceptance testing is going to be required
- **Options**: There is more than one valid way to implement it

### Skip Only For Simple Cases
- **Pure Refactoring**: Internal code cleanup that leaves users completely unaffected
- **Isolated Bug Fixes**: Straightforward fixes whose scope is plain
- **Infrastructure Only**: Changes that users never see
- **Developer Tooling**: Changes to builds, CI/CD, or the development environment
- **Documentation**: Edits that do not alter functionality

### Default Decision Rule
**When in doubt, include user stories AND ask clarifying questions.** The cost of writing thorough, properly clarified stories is typically repaid by:
- Sharper understanding of the requirements
- Closer agreement across the team
- Better criteria for testing
- Clearer communication with stakeholders
- Reduced risk when implementing
- Fewer costly changes mid-development
- A better experience for users

---

# PART 1: PLANNING

## Step 1: Confirm That User Stories Are Needed (MANDATORY)

**CRITICAL**: Complete this assessment before starting on user stories:

### Assessment Process
1. **Analyze Request Context**:
   - Read the initial user request together with the requirements
   - Tell user-facing changes apart from purely internal ones
   - Assess how complex and how broad the work is
   - Estimate how much the business stakeholders are involved

2. **Apply Assessment Criteria**:
   - Compare against the High Priority indicators (always execute)
   - Consider the Medium Priority factors (decide by complexity)
   - Confirm that the case is not a simple one meant to be skipped

3. **Document Assessment Decision**:
   - Create `agentworks-docs/define/plans/user-stories-assessment.md`
   - Explain why stories are worth doing for this request
   - Name the particular assessment criteria that fit
   - Spell out the anticipated benefits (clarity, testing, stakeholder alignment)

4. **Proceed Only If Justified**:
   - Stories must add evident value to the project
   - The assessment must demonstrate that real benefits exceed the overhead
   - The decision ought to be defensible in front of project stakeholders

### Assessment Documentation Template
```markdown
# User Stories Assessment

## Request Analysis
- **Original Request**: [Brief summary]
- **User Impact**: [Direct/Indirect/None]
- **Complexity Level**: [Simple/Medium/Complex]
- **Stakeholders**: [List involved parties]

## Assessment Criteria Met
- [ ] High Priority: [List applicable criteria]
- [ ] Medium Priority: [List applicable criteria with complexity justification]
- [ ] Benefits: [Expected value from user stories]

## Decision
**Execute User Stories**: [Yes/No]
**Reasoning**: [Detailed justification]

## Expected Outcomes
- [List specific benefits user stories will provide]
- [How stories will improve project success]
```

## Step 2: Create Story Plan
- Act as a product owner
- Draft a comprehensive plan whose checklist walks through story development step by step
- Every step and sub-step carries its own checkbox []
- Keep the plan on the methodology and approach used to turn requirements into user stories

## Step 3: Write Questions Suited to the Context
**DIRECTIVE**: Read the requirements and context closely and locate ALL areas where clarifying would lift story quality and the team's understanding. Ask readily, so that no part of story development is left unexamined.

**CRITICAL**: Treat asking as the default whenever ANY ambiguity or gap could influence story quality. A surplus of questions beats stories that are incomplete or unclear.

**See `common/question-protocol.md` for the rules on formatting questions**

- EMBED questions with the [Response]: tag format
- Target ANY ambiguity, gap in information, or area that needs clarifying
- Ask whenever the user's input could sharpen a decision about creating stories
- **When in doubt, ask the question** - overconfidence results in weak stories

**Question categories to weigh** (take ALL categories into account):
- **User Personas** - Probe kinds of users, their roles, traits, and what drives them
- **Story Granularity** - Probe the right amount of detail, how big stories should be, and how to break them down
- **Story Format** - Probe preferred formats, whether to use templates, and documentation conventions
- **Breakdown Approach** - Probe how to organize, how to prioritize, and how to group
- **Acceptance Criteria** - Probe how detailed they are, their format, how testing is approached, and how validation is done
- **User Journeys** - Probe how users work, how they interact, and how the experience unfolds
- **Business Context** - Probe business objectives, how success is measured, and what stakeholders require
- **Technical Constraints** - Probe technical limits, what integrations demand, and where the system ends

## Step 4: Put the Mandatory Story Artifacts in the Plan
- **ALWAYS** list these mandatory artifacts in the story plan:
  - [ ] Generate stories.md holding user stories that follow INVEST criteria
  - [ ] Generate personas.md holding user archetypes and their characteristics
  - [ ] Check that stories are Independent, Negotiable, Valuable, Estimable, Small, Testable
  - [ ] Add acceptance criteria to every story
  - [ ] Link personas to the user stories they concern

## Step 5: Offer Story Options
- Include in the plan document the alternative ways of breaking stories down:
  - **User Journey-Based**: Stories trace how users work and interact
  - **Feature-Based**: Stories built around what the system offers
  - **Persona-Based**: Stories grouped by type of user and what each needs
  - **Domain-Based**: Stories built around business domains or contexts
  - **Epic-Based**: Stories arranged as a hierarchy of epics and sub-stories
- Describe the benefits and trade-offs of each approach
- Hybrid approaches are allowed provided the decision criteria are clear

## Step 6: Save the Story Plan
- Write the complete story plan, with its embedded questions, into the `agentworks-docs/define/plans/` directory
- Filename: `story-generation-plan.md`
- Keep every [Response]: tag in it so the user has a place to answer
- Verify that the plan is complete and covers each aspect of story development

## Step 7: Ask the User for Input
- Instruct the user to complete all [Response]: tags directly in the story plan document
- Point out why an audit trail and written-down decisions are important
- Explain plainly how to fill in the [Response]: tags
- State clearly that each question needs an answer before work continues

## Step 8: Gather the Answers
- Hold until the user has answered each question via the [Response]: tags in the document
- Do not continue before ALL [Response]: tags are filled in
- Review the document to make sure none of the [Response]: tags is blank

## Step 9: ANALYZE ANSWERS (MANDATORY)
Before continuing, you MUST read each user answer with care and check for:
- **Vague or ambiguous responses**: such as "mix of", "somewhere between", "not sure", "depends", "maybe", "probably"
- **Undefined criteria or terms**: Concepts mentioned with no clear definition
- **Contradictory answers**: Replies that clash with one another
- **Missing generation details**: Replies offering no concrete direction for implementing
- **Answers that combine options**: Replies blending several approaches while giving no rule for choosing
- **Incomplete explanations**: Replies that cite outside factors yet never define them
- **Assumption-based responses**: Replies resting on knowledge nobody has spelled out

## Step 10: MANDATORY Follow-up Questions
If the analysis in step 9 finds ANY ambiguous answer, you MUST:
- Create a distinct clarification questions file that uses [Response]: tags
- DO NOT proceed to approval while any ambiguity remains unresolved
- **CRITICAL**: Leave nothing out - every unclear reply gets its own follow-up question
- Required follow-ups follow these example patterns:
  - "Your answer was 'mix of A and B' - which concrete criteria decide when A applies and when B does?"
  - "Your answer was 'somewhere between A and B' - could you spell out precisely what that middle ground is?"
  - "Your answer was 'not sure' - which extra details would let you decide?"
  - "Your answer was 'depends on complexity' - how are the complexity levels and their thresholds defined?"
  - "Your answer was 'hybrid approach' - which exact rules say when each method is used?"
  - "Your answer was 'probably X' - which factors would turn it into a definite X, or a definite not X?"
  - "Your answer was 'standard practice' - could you define what that practice actually is?"

## Step 11: Avoid Implementation Details
- Concentrate on how stories get created rather than on prioritization or development tasks
- Leave technical generation out of the discussion for now
- Stay away from development schedules and sprint planning
- Keep the focus on choices about the structure and format of stories

## Step 12: Log Approval Prompt
- Prior to asking for approval, record the prompt, with a timestamp, in `agentworks-docs/audit.md`
- Put in the full text of the approval prompt
- Format timestamps as ISO 8601

## Step 13: Hold for Explicit Approval of the Plan
- Do not go further before the user explicitly approves the story approach
- Approval must be clear and leave no doubt
- Should the user request changes, update the plan and go through approval again

## Step 14: Record Approval Response
- Record the user's approval response, with a timestamp, in `agentworks-docs/audit.md`
- Quote the user's response text exactly
- State the approval status plainly

---

# PART 2: GENERATION

## Step 15: Load Story Generation Plan
- [ ] Read the whole story plan in `agentworks-docs/define/plans/story-generation-plan.md`
- [ ] Locate the next step not yet done (the first [ ] checkbox)
- [ ] Bring in the context and requirements needed for that step

## Step 16: Execute Current Step
- [ ] Carry out precisely what the current step lays out
- [ ] Create the story artifacts the plan calls for
- [ ] Keep to the methodology and format approved in Planning
- [ ] Use the story breakdown approach stated in the plan

## Step 17: Update Progress
- [ ] Tick the completed step as [x] in the story generation plan
- [ ] Bring the current status in `agentworks-docs/state.md` up to date
- [ ] Persist all the artifacts created

## Step 18: Continue or Complete Generation
- [ ] While steps remain, return to Step 15
- [ ] Once all steps are done, verify that the stories are prepared for the next stage
- [ ] Verify that every mandatory artifact has been produced

## Step 19: Log Approval Prompt
- Prior to asking for approval, record the prompt, with a timestamp, in `agentworks-docs/audit.md`
- Put in the full text of the approval prompt
- Format timestamps as ISO 8601

## Step 20: Show the Completion Message
- Present the completion message in this layout:
     1. **Completion Announcement** (mandatory): Always start the message with:

```markdown
# User Stories Complete
```

     2. **AI Summary** (optional): Offer a bullet-point digest of the generated stories
        - Format: "User stories generation has created [description]:"
        - Bullet the main personas that were produced
        - Bullet the user stories written, giving counts and how they are arranged
        - Note how the stories are structured and what they comply with (INVEST criteria, acceptance criteria)
        - DO NOT include workflow instructions ("please review", "let me know", "proceed to next phase", "before we proceed")
        - Keep it factual and about the content only
     3. **Formatted Workflow Message** (mandatory): Always close the message with this precise format:

```markdown
> **<u>**REVIEW NEEDED:**</u>**  
> Please inspect the user stories and personas at: `agentworks-docs/define/user-stories/stories.md` and `agentworks-docs/define/user-stories/personas.md`



> **<u>**WHAT COMES NEXT?**</u>**
>
> **Your options:**
>
> **REVISE** -  Request edits to the stories or personas based on your review  
> **APPROVE AND PROCEED** - Approve user stories and move on to **Delivery Planning**

---
```

## Step 21: Hold for Explicit Approval of the Generated Stories
- Do not go further before the user explicitly approves the generated stories
- Approval must be clear and leave no doubt
- Should the user request changes, update the stories and go through approval again

## Step 22: Record Approval Response
- Record the user's approval response, with a timestamp, in `agentworks-docs/audit.md`
- Quote the user's response text exactly
- State the approval status plainly

## Step 23: Update Progress
- Flag the User Stories stage as complete in `state.md`
- Bring the "Current Status" section up to date
- Prepare for the hand-off to the next stage

---

# CRITICAL RULES

## Planning Phase Rules
- **CONTEXT-APPROPRIATE QUESTIONS**: Raise only questions that bear on this particular context
- **MANDATORY ANSWER ANALYSIS**: Always screen answers for ambiguities before continuing
- **NO PROCEEDING WITH AMBIGUITY**: Each vague answer has to be cleared up ahead of generation
- **EXPLICIT APPROVAL REQUIRED**: The user has to approve the plan prior to the start of generation

## Generation Phase Rules
- **NO HARDCODED LOGIC**: Perform only what the story generation plan says
- **FOLLOW PLAN EXACTLY**: Never stray from the sequence of steps
- **UPDATE CHECKBOXES**: Tick [x] the moment a step is done
- **USE APPROVED METHODOLOGY**: Hold to the story approach selected in Planning
- **VERIFY COMPLETION**: Make sure all story artifacts are finished before continuing

## Completion Criteria
- All planning questions are answered and the ambiguities cleared
- The story plan carries the user's explicit approval
- Each step of the story generation plan is ticked [x]
- All story artifacts exist as the plan prescribes (stories.md, personas.md)
- The generated stories carry the user's explicit approval
- The stories have been checked and are prepared for the next stage
