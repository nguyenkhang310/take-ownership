# Solution Design - Detailed Steps

## Purpose
**Coarse-grained component discovery and service layer design**

Solution Design concentrates on:
- Identifying the principal functional components and what each one owns
- Defining component interfaces (detailed business logic stays out)
- Laying out the service layer that coordinates the components
- Fixing how components rely on and communicate with one another

**Note**: Designing business logic in detail happens later, during Functional Design (per-unit, DELIVER phase)

## Prerequisites
- Workspace Scan has to be complete
- Requirements Analysis is advisable (it provides functional context)
- User Stories are advisable (stories guide design choices)
- The execution plan has to indicate that the Solution Design stage ought to run

## Step-by-Step Execution

### 1. Analyze Context
- Read `agentworks-docs/define/requirements/requirements.md` and `agentworks-docs/define/user-stories/stories.md`
- Identify the central business capabilities and functional areas
- Work out the size and complexity the design calls for

### 2. Create Solution Design Plan
- Draft a plan, using checkboxes [], for the solution design
- Make it revolve around components, responsibilities, methods, business rules, and services
- Every step and sub-step carries its own checkbox []

### 3. Put the Mandatory Design Artifacts in the Plan
- **ALWAYS** list these mandatory artifacts in the design plan:
  - [ ] Generate components.md holding component definitions and high-level responsibilities
  - [ ] Generate component-methods.md holding method signatures (Functional Design fills in the business rules later)
  - [ ] Generate services.md holding service definitions and orchestration patterns
  - [ ] Generate component-dependency.md holding dependency relationships and communication patterns
  - [ ] Check that the design is complete and consistent

### 4. Write Questions Suited to the Context
**DIRECTIVE**: Read the requirements and stories closely, then write questions that suit THIS specific solution design. The categories below serve as a guide. Walk through every category; where you cannot tell whether it applies, ask rather than skip - overconfidence yields poor outcomes (see ask-before-assume.md).

- EMBED questions with the [Response]: tag format
- Target ANY ambiguity, gap in information, or area that needs clarifying
- Ask whenever the user's input could sharpen a design decision
- **When in doubt, ask the question** - overconfidence results in weak designs

**Question categories to weigh** (take ALL categories into account):
- **Component Identification** - Probe where components begin and end, how they are organized, and how they get grouped
- **Component Methods** - Probe signatures, what goes in and comes out, and the contracts of interfaces (business rules in detail wait until later)
- **Service Layer Design** - Probe how services are orchestrated, where their boundaries lie, and how they coordinate
- **Component Dependencies** - Probe communication styles, how dependencies are managed, and worries about coupling
- **Design Patterns** - Probe preferred architectural style, which patterns to adopt, and limits on the design

### 5. Save the Solution Design Plan
- Write it to `agentworks-docs/define/plans/solution-design-plan.md`
- Keep every [Response]: tag in it so the user has a place to answer
- Verify that the plan covers each aspect of the design

### 6. Ask the User for Input
- Instruct the user to complete the [Response]: tags directly in the plan document
- Point out how important the design decisions are
- Explain plainly how to fill in the [Response]: tags

### 7. Gather the Answers
- Hold until the user has answered each question via the [Response]: tags in the document
- Do not continue before ALL [Response]: tags are filled in
- Review the document to make sure none of the [Response]: tags is blank

### 8. ANALYZE ANSWERS (MANDATORY)
Before continuing, you MUST read each user answer with care and check for:
- **Vague or ambiguous responses**: such as "mix of", "somewhere between", "not sure", "depends"
- **Undefined criteria or terms**: Concepts mentioned with no clear definition
- **Contradictory answers**: Replies that clash with one another
- **Missing design details**: Replies offering no concrete direction
- **Answers that combine options**: Replies blending several approaches while giving no rule for choosing

### 9. MANDATORY Follow-up Questions
If the analysis in step 8 finds ANY ambiguous answer, you MUST:
- Add focused follow-up questions to the plan document, each with a [Response]: tag
- DO NOT proceed to approval while any ambiguity remains
- Required follow-ups follow these example patterns:
  - "Your answer was 'mix of A and B' - which concrete criteria decide when A applies and when B does?"
  - "Your answer was 'somewhere between A and B' - could you spell out precisely what that middle ground is?"
  - "Your answer was 'not sure' - which extra details would let you decide?"
  - "Your answer was 'depends on complexity' - how are the complexity levels defined?"

### 10. Produce the Solution Design Artifacts
- Execute the approved plan to create the design artifacts
- Create `agentworks-docs/define/solution-design/components.md` containing:
  - Component name and purpose
  - Component responsibilities
  - Component interfaces
- Create `agentworks-docs/define/solution-design/component-methods.md` containing:
  - Signatures of the methods of each component
  - What each method is for, at a high level
  - Types of inputs and outputs
  - Note: Functional Design (per-unit, DELIVER phase) is where detailed business rules get defined
- Create `agentworks-docs/define/solution-design/services.md` containing:
  - Service definitions
  - Service responsibilities
  - Service interactions and orchestration
- Create `agentworks-docs/define/solution-design/component-dependency.md` containing:
  - Dependency matrix showing relationships
  - Communication patterns between components
  - Data flow diagrams
- Create `agentworks-docs/define/solution-design/solution-design.md`, which consolidates the separate design documents above into a single document.

### 11. Log Approval
- Write the approval prompt to `agentworks-docs/audit.md` with a timestamp
- Include the approval prompt in its entirety
- Use ISO 8601 for timestamps

### 12. Show the Completion Message

```markdown
# Solution Design Complete

[AI-generated summary of solution design artifacts created in bullet points]

> **<u>**REVIEW NEEDED:**</u>**  
> Please inspect the solution design artifacts at: `agentworks-docs/define/solution-design/`

> **<u>**WHAT COMES NEXT?**</u>**
>
> **Your options:**
>
> **REVISE** - Request edits to the solution design if required
> [IF Work Breakdown is skipped:]
> **ADD WORK BREAKDOWN** - Choose to include the **Work Breakdown** stage (currently skipped)
> **APPROVE AND PROCEED** - Approve design and move on to **[Work Breakdown/DELIVER PHASE]**
```

### 13. Hold for Explicit Approval
- Do not go further before the user explicitly approves the solution design
- Approval must be clear and leave no doubt
- Should the user request changes, update the design and go through approval again

### 14. Record Approval Response
- Write the user's approval reply, plus a timestamp, to `agentworks-docs/audit.md`
- Reproduce the reply word for word
- Mark the approval status in plain terms

### 15. Update Progress
- Flag the Solution Design stage as complete in `agentworks-docs/state.md`
- Bring the "Current Status" section up to date
- Prepare for the hand-off to the next stage
