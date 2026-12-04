# Workspace Scan

**Purpose**: Establish the state of the workspace and detect any AgentWorks project already underway

## Step 1: Look for an Existing AgentWorks Project

Test whether `agentworks-docs/state.md` is present:
- **If present**: Pick up from the most recent phase (pull in context from the earlier phases)
- **If absent**: Carry on with the assessment of a new project

## Step 2: Inspect the Workspace for Existing Code

**Decide whether the workspace already holds code:**
- Search the workspace for source files (.java, .py, .js, .ts, .jsx, .tsx, .kt, .kts, .scala, .groovy, .go, .rs, .rb, .php, .c, .h, .cpp, .hpp, .cc, .cs, .fs, etc.)
- Look for build files (pom.xml, package.json, build.gradle, etc.)
- Watch for signs of a project layout
- Leave out `.kiro/`, `agentworks-docs/` and `skills-lock.json`: steering, rules and installed agent skills (which can hold scripts) are not project code
- Determine the workspace root directory (NOT agentworks-docs/)

**Write down what you find:**
```markdown
## Workspace Status
- **Pre-existing Code**: [Yes/No]
- **Programming Languages**: [List if found]
- **Build System**: [Maven/Gradle/npm/etc. if found]
- **Project Structure**: [Monolith/Microservices/Library/Empty]
- **Workspace Root**: [Absolute path]
```

## Step 3: Pick the Following Phase

**IF the workspace is empty (no code present)**:
- Set the flag: `brownfield = false`
- Following phase: Requirements Analysis

**IF the workspace contains code**:
- Set the flag: `brownfield = true`
- Look in `agentworks-docs/define/codebase-analysis/` for earlier codebase analysis artifacts
- **IF codebase analysis artifacts are there**:
    - Judge whether they are out of date (compare the artifact timestamps with the last significant change to the codebase)
    - **IF the artifacts are current**: Load them and jump to Requirements Analysis
    - **IF the artifacts are out of date**: Following phase is Codebase Analysis (run it again to bring the artifacts up to date)
    - **IF the user explicitly asks for a rerun**: Following phase is Codebase Analysis no matter how fresh the artifacts are
- **IF there are no codebase analysis artifacts**: Following phase is Codebase Analysis

## Step 4: Create the Initial State File

Create `agentworks-docs/state.md`:

```markdown
# AgentWorks State Tracking

## Project Details
- **Project Kind**: [Greenfield/Brownfield]
- **Started On**: [ISO timestamp]
- **Active Stage**: DEFINE - Workspace Scan

## Workspace Status
- **Pre-existing Code**: [Yes/No]
- **Codebase Analysis Needed**: [Yes/No]
- **Workspace Root**: [Absolute path]

## Code Location Rules
- **Application Code**: Workspace root (NEVER in agentworks-docs/)
- **Documentation**: agentworks-docs/ only
- **Structure patterns**: See implementation.md Critical Rules

## Stage Tracker
[Will be populated as workflow progresses]
```

## Step 5: Show the Completion Message

**For Brownfield Projects:**
```markdown
# Workspace Scan Complete

What the workspace scan found:
• **Project Type**: Brownfield project
• [AI-generated summary of workspace findings in bullet points]
• **Next Step**: Moving on to **Codebase Analysis** to examine the existing codebase...
```

**For Greenfield Projects:**
```markdown
# Workspace Scan Complete

What the workspace scan found:
• **Project Type**: Greenfield project
• **Next Step**: Moving on to **Requirements Analysis**...
```

## Step 6: Move On Without Waiting

- **No user approval needed** - the message is purely informational
- Go straight to the following phase:
  - **Brownfield**: Codebase Analysis (when no artifacts exist yet) or Requirements Analysis (when artifacts exist)
  - **Greenfield**: Requirements Analysis
