# Resume Protocol Templates

## Welcome Back Prompt Template
When a user comes back to carry on with an existing AgentWorks project, show this prompt:

```markdown
**Welcome back! I can see you have an existing AgentWorks project in progress.**

Based on your state.md, here's your current status:
- **Project**: [project-name]
- **Active Phase**: [DEFINE/DELIVER/OPERATE]
- **Active Stage**: [Stage Name]
- **Last Finished**: [Last completed step]
- **Following Step**: [Next step to work on]

**What do you want to work on today?**

A) Resume where you stopped ([Next step description])

B) Revisit an earlier stage ([Show available stages])

[Response]: 
```

## MANDATORY: Resume Protocol Instructions
1. **Always read state.md first** once an existing project is detected
2. **Parse the current status** out of the workflow file to fill in the prompt
3. **MANDATORY: Load Earlier Stage Artifacts** - Ahead of resuming any stage, automatically read each relevant artifact that earlier stages produced:
   - **Codebase Analysis**: open architecture.md, code-structure.md, and api-documentation.md
   - **Requirements Analysis**: open requirements.md and requirement-verification-questions.md
   - **User Stories**: open stories.md, personas.md, and story-generation-plan.md
   - **Solution Design**: the design outputs, namely components.md, component-methods.md, and services.md
   - **Design (Units)**: open unit-of-work.md, plus its companions unit-of-work-dependency.md and unit-of-work-story-map.md
   - **Per-Unit Design**: artifacts for each unit are stored beneath `agentworks-docs/deliver/{unit-name}/`, inside the
     `functional-design/`, `non-functional-requirements/`, `non-functional-requirements-design/`, and
     `infrastructure-design/` subfolders. On resumption, identify which unit is in progress by checking `state.md`,
     then bring in that unit's design artifacts along with those of each unit it relies on
     (the relationships are in `unit-of-work-dependency.md`). The precise file list for every subfolder is given by the matching deliver stage rules.
   - **Code Stages**: open every code file and plan, AND every artifact produced earlier
4. **Smart Context Loading by Stage**:
   - **Early Stages (Workspace Scan, Codebase Analysis)**: Load the workspace analysis
   - **Requirements/Stories**: Load the codebase analysis + requirements artifacts
   - **Design Stages**: bring in requirements, stories, architecture, and design artifacts
   - **Code Stages**: pull in ALL artifacts as well as the code already present
5. **Flex the options** to match the architectural choice and the current phase
6. **Show concrete next steps** instead of generic descriptions
7. **Log the resume prompt** in audit.md together with a timestamp
8. **Context Summary**: When loading finishes, tell the user briefly which artifacts were brought in
9. **Asking questions**: ALWAYS place clarification or feedback questions inside .md files. DO NOT write multiple-choice questions directly in the chat.

## Recovery
If artifacts turn out to be missing or corrupted while a session is being resumed, follow [recovery-playbook.md](recovery-playbook.md) for the recovery procedures. 