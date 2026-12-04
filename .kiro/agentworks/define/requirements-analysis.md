# Requirements Analysis (Flexible)

**Act in the role** of a product owner

**Flexible Phase**: Executes on every run. How much detail it produces flexes with the problem's complexity.

**See [detail-right-sizing.md](../common/detail-right-sizing.md) for the explanation of right-sized detail**

## Prerequisites
- Workspace Scan has to be complete
- Codebase Analysis has to be complete (if brownfield)

## Execution Steps

### Step 1: Load Codebase Analysis Context (if available)

**IF brownfield project**:
- Load `agentworks-docs/define/codebase-analysis/architecture.md`
- Load `agentworks-docs/define/codebase-analysis/component-inventory.md`
- Load `agentworks-docs/define/codebase-analysis/technology-stack.md`
- Use them to get a picture of the system as it stands while you analyze the request

### Step 2: Analyze User Request (Intent Check)

#### 2.1 Request Clarity
- **Clear**: Precise, well-scoped, can be acted on directly
- **Vague**: Broad or ambiguous, so it needs clarifying
- **Incomplete**: Lacks essential information

#### 2.2 Request Type
- **New Feature**: Introducing functionality that does not exist yet
- **Bug Fix**: Correcting a defect that already exists
- **Refactoring**: Restructuring code for the better
- **Upgrade**: Bumping dependencies or frameworks
- **Migration**: Switching over to another technology
- **Enhancement**: Extending or polishing a feature already there
- **New Project**: Beginning with a blank slate

#### 2.3 Initial Scope Estimate
- **Single File**: One file is edited
- **Single Component**: One component or package is edited
- **Multiple Components**: Edits spread over a number of components
- **System-wide**: The whole system is touched
- **Cross-system**: More than one system is touched

#### 2.4 Initial Complexity Estimate
- **Trivial**: A plain, direct change
- **Simple**: The route to implementation is obvious
- **Moderate**: Some intricacy and a handful of factors to weigh
- **Complex**: Considerable intricacy and many factors to weigh

### Step 3: Pick the Requirements Detail Level

**Let the request analysis drive the choice of detail level:**

**Lean Detail** - Choose when:
- The request is clear and simple
- Detailed requirements are unnecessary
- A record of the basic understanding suffices

**Balanced Detail** - Choose when:
- The request calls for clarification
- Both functional and non-functional requirements are called for
- Complexity is typical

**Thorough Detail** - Choose when:
- The project is complex and involves multiple stakeholders
- The system carries high risk or is critical
- Detailed, traceable requirements are called for

### Step 4: Evaluate the Requirements So Far

Go through whatever the user has provided:
   - Statements of intent or descriptions (audit.md already holds them)
   - Requirements documents that exist already (look in the workspace when the user refers to them)
   - Content pasted in, or references to files
   - Turn any document that is not markdown into markdown

### Step 5: Deep Check of Completeness

**CRITICAL**: Analyze thoroughly to judge whether the requirements are complete. Asking questions is the default whenever ANY ambiguity or gap exists.

**MANDATORY**: Examine ALL of the areas below, and raise questions for ANY of them that is not clear:
- **Functional Requirements**: Main features, how users interact, how the system behaves
- **Non-Functional Requirements**: Speed, security, ability to scale, ease of use
- **User Scenarios**: Use cases, journeys, unusual cases, failure cases
- **Business Context**: Objectives, limits, measures of success, what stakeholders need
- **Technical Context**: Where integrations occur, what data is needed, where the system ends
- **Quality Attributes**: Dependability, ease of maintenance, ease of testing, accessibility

**When in doubt, ask questions** - incomplete requirements lead to weak implementations.

### Step 5.1: Addon Toggle Prompts

**MANDATORY**: Go through each `*.toggle.md` file located in the `addons/` subfolders (loaded at the start of the workflow), searching for a `## Toggle Prompt` section. An addon that declares one adds its question to the clarifying questions file written in Step 6. Word each toggle question in the language the user writes in during the conversation.

After the answers arrive:
1. Note whether each addon is turned on, in `agentworks-docs/state.md` under `## Addon Configuration`:

```markdown
## Addon Configuration
| Addon | Enabled | Decided At |
|---|---|---|
| [Addon Name] | [Yes/No] | Requirements Analysis |
```

2. **Deferred Rule Loading**: When the user toggled an addon ON, bring in its complete rules file right now. The file name follows a convention: drop `.toggle.md` from the toggle file's name and put `.md` on the end (e.g., `security-essentials.toggle.md` → `security-essentials.md`). When the user toggled an addon OFF, do NOT load the complete rules file.

### Step 6: Write Clarifying Questions (PROACTIVE APPROACH)
   - **ALWAYS** create `agentworks-docs/define/requirements/requirement-verification-questions.md` unless the requirements are already exceptionally clear and complete
   - Cover ANY area that is absent, unclear, or ambiguous
   - Concentrate on functional requirements, non-functional requirements, user scenarios, and business context
   - Have the user complete each [Response]: tag inside the questions document itself
   - For multiple-choice answers:
     - Letter the options A, B, C, D and so on
     - Keep the options mutually exclusive, with no overlap between them
     - ALWAYS add an option for a custom response: "X) Other (please describe after [Response]: tag below)"
   - Wait until the user has answered inside the document
   - **MANDATORY**: Examine ALL answers for ambiguities and draft follow-up questions whenever they are needed
   - **MANDATORY**: Keep on asking until ALL ambiguities are settled OR the user explicitly asks to proceed

### STOP: GATE: Await User Answers
DO NOT proceed to Step 7 until all questions in requirement-verification-questions.md are answered and validated.
Hand the question file to the user, then STOP.

### Step 7: Write the Requirements Document
   - **PREREQUISITE**: The gate in Step 6 has been cleared - every answer is in and analyzed
   - Create `agentworks-docs/define/requirements/requirements.md`
   - Begin with a summary of the intent check:
     - User request
     - Request type
     - Scope estimate
     - Complexity estimate
   - Include functional as well as non-functional requirements
   - Fold in what the user answered to the clarifying questions
   - Close with a brief summary of the main requirements

### Step 8: Refresh State Tracking

Update `agentworks-docs/state.md`:

```markdown
## Stage Tracker
### DEFINE PHASE
- [x] Workspace Scan
- [x] Codebase Analysis (if applicable)
- [x] Requirements Analysis
```

### Step 9: Log and Proceed
   - Write the approval prompt, along with a timestamp, to `agentworks-docs/audit.md`
   - Present the completion message in this layout:
     1. **Completion Announcement** (mandatory): Always start the message with:

```markdown
# Requirements Analysis Complete
```

     2. **AI Summary** (optional): Offer a bullet-point digest of the requirements
        - Format: "Requirements analysis has identified [project type/complexity]:"
        - Bullet the main functional requirements
        - Bullet the main non-functional requirements
        - Where relevant, note architectural considerations or technical decisions
        - DO NOT include workflow instructions ("please review", "let me know", "proceed to next phase", "before we proceed")
        - Keep it factual and about the content only
     3. **Formatted Workflow Message** (mandatory): Always close the message with this precise format:

```markdown
> **<u>**REVIEW NEEDED:**</u>**  
> Please inspect the requirements document at: `agentworks-docs/define/requirements/requirements.md`



> **<u>**WHAT COMES NEXT?**</u>**
>
> **Your options:**
>
> **REVISE** - Request edits to the requirements if required based on your review 
> [IF User Stories will be skipped, add this option:]
> **ADD USER STORIES** - Choose to include the **User Stories** stage (currently skipped based on project simplicity)  
> **APPROVE AND PROCEED** - Approve requirements and move on to **[User Stories/Delivery Planning]**

---
```

**Note**: Include the "ADD USER STORIES" option solely when the User Stories stage is going to be skipped. Substitute [User Stories/Delivery Planning] with the real name of the next stage.

   - Wait for the user's explicit approval before continuing
   - Write down the approval reply together with a timestamp
   - Flag the Requirements Analysis stage as complete in state.md
