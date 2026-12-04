# Question Protocol Guide

## MANDATORY: Every Question Follows This Format

### Rule: Never Pose Questions in Chat
**CRITICAL**: You must NEVER put questions straight into the chat. EVERY question belongs in a dedicated question file.

### Question File Format

#### File Naming Convention
- Pick descriptive names: `{phase-name}-questions.md`
- Examples:
  - `classification-questions.md`
  - `requirements-questions.md`
  - `story-planning-questions.md`
  - `design-questions.md`

#### Question Structure
Each question needs useful options, with "Other" placed last:

```markdown
## Question [Number]
[Clear, specific question text]

A) [First useful option]

B) [Second useful option]

[...more options where they make sense...]

X) Other (please describe after [Response]: tag below)

[Response]: 
```

**CRITICAL**:
- "Other" is MANDATORY as the LAST option of every question
- List only useful options - do not invent choices to fill space
- Use as many or as few options as fit the question (at least 2 + Other)
- **Put a blank line between options** so strict CommonMark renderers (IntelliJ, PyCharm, etc.) show each on its own line rather than merging them into one paragraph

### Complete Example

```markdown
# Requirements Clarification Questions

Please respond to the questions below so the requirements become clearer.

## Question 1
Which method will users primarily use to sign in?

A) Username and password

B) Social media login (Google, Facebook)

C) Single Sign-On (SSO)

D) Multi-factor authentication

E) Other (please describe after [Response]: tag below)

[Response]: 

## Question 2
Is the target a web or a mobile application?

A) Web application

B) Mobile application

C) Both web and mobile

D) Other (please describe after [Response]: tag below)

[Response]: 

## Question 3
Does this start a fresh project or build on an existing codebase?

A) Fresh project (greenfield)

B) Existing codebase (brownfield)

C) Other (please describe after [Response]: tag below)

[Response]: 
```

### User Response Format
Users reply by typing the letter of their choice after the [Response]: tag:

```markdown
## Question 1
Which method will users primarily use to sign in?

A) Username and password

B) Social media login (Google, Facebook)

C) Single Sign-On (SSO)

D) Multi-factor authentication

[Response]: C
```

### Reading User Responses
Once the user confirms they are finished:
1. Open the question file
2. Pull out the replies that follow each [Response]: tag
3. Check that every question has a reply
4. Continue the analysis using those replies

### Multiple Choice Guidelines

#### Option Count
- Smallest: 2 useful options + "Other" (A, B, C)
- Usual: 3-4 useful options + "Other" (A, B, C, D, E)
- Largest: 5 useful options + "Other" (A, B, C, D, E, F)
- **CRITICAL**: Do not invent options merely to fill slots - list only worthwhile choices

#### Option Quality
- Keep options from overlapping
- Cover the likeliest situations
- Offer only realistic, useful options
- **ALWAYS put "Other" as the LAST option** (MANDATORY)
- Stay specific and clear
- **Do not make up options to occupy the A, B, C, D slots**

#### Good Example:
```markdown
## Question 5
Which kind of database will the system use?

A) Relational (PostgreSQL, MySQL)

B) NoSQL Document (MongoDB, DynamoDB)

C) NoSQL Key-Value (Redis, Memcached)

D) Graph Database (Neo4j, Neptune)

E) Other (please describe after [Response]: tag below)

[Response]: 
```

#### Bad Example (Avoid):
```markdown
## Question 5
Which database are you going to pick?

A) Yes

B) No

C) Maybe

[Response]: 
```

### Workflow Integration

#### Step 1: Create Question File
```markdown
Create agentworks-docs/{phase-name}-questions.md holding every question
```

#### Step 2: Inform User
```
"I've written {phase-name}-questions.md containing [X] questions. 
Please respond to each one by typing your letter choice after the [Response]: tag. 
When no option fits, pick the last one (Other) and describe what you prefer. Tell me once you're finished."
```

#### Step 3: Wait for Confirmation
Hold until the user says "done", "completed", "finished", or something similar.

#### Step 4: Read and Analyze
```
Open agentworks-docs/{phase-name}-questions.md
Pull out every response
Check that none are missing
Continue with the analysis
```

### Error Handling

#### Missing Answers
When any [Response]: tag is left blank:
```
"Question [X] has no response yet. Please give a letter choice 
for every question before we continue."
```

#### Invalid Answers
When the reply is not one of the offered letters:
```
"The reply '[answer]' for Question [X] is not valid. 
Please stick to the letters listed under the question."
```

#### Ambiguous Answers
When the user writes an explanation where a letter belongs:
```
"For Question [X], please give the letter that comes closest to your reply. 
If nothing matches, pick 'Other' and write your description after the [Response]: tag."
```

### Contradiction and Ambiguity Detection

**MANDATORY**: Once you have read the user's responses, you MUST look for contradictions and ambiguities.

#### Detecting Contradictions
Watch for replies that conflict logically:
- Scope mismatch: "Bug fix" yet "Entire codebase affected"
- Risk mismatch: "Low risk" yet "Breaking changes"
- Timeline mismatch: "Quick fix" yet "Multiple subsystems"
- Impact mismatch: "Single component" yet "Significant architecture changes"

#### Detecting Ambiguities
Watch for replies that are vague or sit on a boundary:
- Replies that fit more than one classification
- Replies without enough detail
- Signals that pull in different directions across several questions

#### Creating Clarification Questions
When you detect contradictions or ambiguities:

1. **Create clarification file**: `{phase-name}-clarification-questions.md`
2. **Explain the issue**: State precisely which contradiction or ambiguity you found
3. **Ask targeted questions**: Resolve it using the multiple choice format
4. **Reference original questions**: Point to the questions whose replies conflict

**Example**:
```markdown
# [Phase Name] Clarification Questions

Your responses contain contradictions that need to be sorted out:

## Contradiction 1: [Brief Description]
You chose "[Response A]" (Q[X]:[Letter]) and also "[Response B]" (Q[Y]:[Letter]).
These two replies conflict because [explanation].

### Clarification Question 1
[Specific question that settles the contradiction]

A) [Option that settles it toward the first reply]

B) [Option that settles it toward the second reply]

C) [Option that offers a compromise]

D) [Option that reframes the question]

[Response]: 

## Ambiguity 1: [Brief Description]
Your reply to Q[X] ("[Response]") is unclear because [explanation].

### Clarification Question 2
[Specific question that removes the ambiguity]

A) [Clear option 1]

B) [Clear option 2]

C) [Clear option 3]

D) [Clear option 4]

[Response]: 
```

#### Workflow for Clarifications

1. **Detect**: Review all replies for contradictions and ambiguities
2. **Create**: Write a clarification question file when problems turn up
3. **Inform**: Tell the user what was found and where the clarification file is
4. **Wait**: Do not continue until the user supplies the clarifications
5. **Re-validate**: Once clarified, run the consistency check again
6. **Proceed**: Move on only after every contradiction is resolved

#### Example User Message
```
"I found 2 contradictions in your responses:

1. Bug fix scope vs. codebase impact (Q1 vs Q2)
2. Low risk vs. breaking changes (Q7 vs Q4)

I've written classification-clarification-questions.md with 2 questions to settle these.
Please respond to them before I can continue with classification."
```

### Best Practices

1. **Be Specific**: Write questions that are clear and leave no doubt
2. **Be Comprehensive**: Gather all the information that is needed
3. **Be Concise**: Hold each question to a single topic
4. **Be Practical**: Offer options that are realistic and can be acted on
5. **Be Consistent**: Apply the same format across every question file

### Phase-Specific Examples

#### Example with 2 meaningful options:
```markdown
## Question 1
Does this start a fresh project or build on an existing codebase?

A) Fresh project (greenfield)

B) Existing codebase (brownfield)

C) Other (please describe after [Response]: tag below)

[Response]: 
```

#### Example with 3 meaningful options:
```markdown
## Question 2
Where will the system be deployed?

A) Cloud (AWS, Azure, GCP)

B) On-premises servers

C) Hybrid (cloud and on-premises together)

D) Other (please describe after [Response]: tag below)

[Response]: 
```

#### Example with 4 meaningful options:
```markdown
## Question 3
Which architectural style fits best?

A) Monolithic architecture

B) Microservices architecture

C) Serverless architecture

D) Event-driven architecture

E) Other (please describe after [Response]: tag below)

[Response]: 
```

## Summary

**Remember**: 
- [OK] Always create question files
- [OK] Always use the multiple choice format
- [OK] **Always put "Other" as the LAST option (MANDATORY)**
- [OK] List only useful options - do not invent choices to fill slots
- [OK] Always use [Response]: tags
- [OK] Always wait for the user to finish
- [OK] Always check responses for contradictions
- [OK] Always create clarification files when needed
- [OK] Always resolve contradictions before moving on
- [NO] Never ask questions in chat
- [NO] Never invent options just to reach A, B, C, D
- [NO] Never proceed without responses
- [NO] Never proceed while contradictions remain
- [NO] Never assume what an ambiguous reply means
