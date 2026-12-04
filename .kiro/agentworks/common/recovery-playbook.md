# Recovery Playbook and Procedures

## General Failure Handling Principles

### When Errors Occur
1. **Identify the error**: State plainly what failed
2. **Assess impact**: Decide whether the error blocks the work or can be bypassed
3. **Communicate**: Tell the user about the error and the choices they have
4. **Offer solutions**: Lay out clear steps to fix the error or get around it
5. **Document**: Record the error and how it was resolved in `audit.md`

### Error Severity Levels

**Critical**: The workflow cannot go on
- Required files or artifacts are missing
- User input is invalid and cannot be processed
- System errors block file operations

**High**: The stage cannot finish as it was planned
- Answers to required questions are incomplete
- User responses contradict each other
- Dependencies from earlier stages are missing

**Medium**: The stage can go on if a workaround is used
- Optional artifacts are missing
- Non-critical validation checks fail
- Partial completion is possible

**Low**: Small issues that do not hold up progress
- Formatting is inconsistent
- Optional information is missing
- Warnings that do not block

## Stage-Specific Error Handling

### Workspace Scan Errors

**Error**: Workspace files cannot be read
- **Cause**: Permission problems, absent directories
- **Solution**: Have the user confirm the workspace path and permissions
- **Workaround**: Continue using only what the user supplies

**Error**: The existing `state.md` is corrupted
- **Cause**: Hand edits, an earlier run that did not finish
- **Solution**: Ask the user whether to begin afresh or try to recover
- **Recovery**: Make a backup, then start a new state file

**Error**: The required stages cannot be determined
- **Cause**: The user gave too little information
- **Solution**: Ask clarifying questions about intent and scope
- **Workaround**: Fall back to a comprehensive execution plan

### Requirements Analysis Errors

**Error**: The user gives requirements that contradict each other
- **Cause**: Fuzzy understanding, needs that keep shifting
- **Solution**: Write follow-up questions that resolve the contradictions
- **Do Not Proceed**: Until the contradictions are settled

**Error**: The requirements document cannot be converted
- **Cause**: Unsupported format, damaged file
- **Solution**: Ask the user to supply the requirements in a supported format
- **Workaround**: Work from the user's spoken description

**Error**: Answers to the verification questions are incomplete
- **Cause**: The user skipped questions, or was unsure how to answer
- **Solution**: Point out the unanswered questions and give examples
- **Do Not Proceed**: Until every required question is answered

### User Stories Errors

**Error**: Requirements cannot be mapped to stories
- **Cause**: Requirements too vague, functional details missing
- **Solution**: Go back to Requirements Analysis for clarification
- **Workaround**: Write stories from the information at hand and flag them as incomplete

**Error**: The user gives ambiguous answers to story planning
- **Cause**: Options unclear, a hard decision
- **Solution**: Add follow-up questions that include specific examples
- **Do Not Proceed**: Until the ambiguities are settled

**Error**: The story generation plan has steps that are not done
- **Cause**: Execution was cut short, steps were skipped
- **Solution**: Pick up again at the first step that is not done
- **Recovery**: Look over the finished steps and carry on from the checkpoint

### Solution Design Errors

**Error**: An architectural decision is unclear or self-contradictory
- **Cause**: Ambiguous answers, requirements in conflict
- **Solution**: Add follow-up questions to clarify the decision
- **Do Not Proceed**: Until the decision is clear and recorded

**Error**: The number of services/units cannot be determined
- **Cause**: Too little information about boundaries
- **Solution**: Ask pointed questions on deployment, team structure, scaling
- **Workaround**: Default to a monolith and allow a change later

### Design Errors

**Error**: Unit dependencies form a cycle
- **Cause**: Poorly drawn boundaries, tight coupling
- **Solution**: Pinpoint the circular dependencies and propose refactoring
- **Recovery**: Adjust the unit boundaries so the cycles break

**Error**: The unit design plan lacks steps
- **Cause**: Plan generation did not finish, a template error
- **Solution**: Regenerate the plan with every required step
- **Recovery**: Add the absent steps to the current plan

**Error**: Design artifacts cannot be generated
- **Cause**: Unit information is missing, requirements are unclear
- **Solution**: Return to Work Breakdown to clarify the unit definition
- **Workaround**: Produce a partial design and flag the gaps

### Non-Functional Implementation Errors

**Error**: The chosen technology stack is incompatible
- **Cause**: Requirements in conflict, platform limits
- **Solution**: Point out the incompatibilities and ask the user to pick
- **Do Not Proceed**: Until compatible choices are made

**Error**: Organizational constraints cannot be satisfied
- **Cause**: Network restrictions, security policies
- **Solution**: Record the constraints and ask the user for workarounds
- **Escalation**: Setup may need a human to step in

**Error**: A non-functional implementation step needs a human to act
- **Cause**: The AI cannot do certain tasks (network config, credentials)
- **Solution**: Mark the step clearly as **HUMAN TASK** and supply instructions
- **Wait**: For the user to confirm before going further

### Implementation Planning Errors

**Error**: The implementation plan is incomplete
- **Cause**: Design artifacts are missing, requirements unclear
- **Solution**: Go back to the Design stage and finish the artifacts
- **Recovery**: Build the plan from the information available and flag the gaps

**Error**: Unit dependencies are not satisfied
- **Cause**: The units depended on have not been generated yet
- **Solution**: Reorder the generation sequence so dependencies come first
- **Workaround**: Generate against stub dependencies and integrate afterward

### Implementation Errors (Part 2: Implementation)

**Error**: Code cannot be generated for a step
- **Cause**: Design information is thin, requirements unclear
- **Solution**: Skip the step, record it as incomplete, move on
- **Recovery**: Come back to the step once more information is gathered

**Error**: The generated code contains syntax errors
- **Cause**: Template problems, language-specific issues
- **Solution**: Correct the syntax errors and regenerate if necessary
- **Validation**: Confirm the code compiles before going further

**Error**: Test generation fails
- **Cause**: Intricate logic, test framework setup missing
- **Solution**: Produce a basic test skeleton and flag it for manual completion
- **Workaround**: Continue without tests and add them in the Operate phase

### Operate Errors

**Error**: The build tool cannot be determined
- **Cause**: Unusual project layout, several build systems
- **Solution**: Ask the user to name the build tool and commands
- **Workaround**: Supply generic instructions that the user adapts

**Error**: The deployment target is unclear
- **Cause**: Several environments, intricate infrastructure
- **Solution**: Ask the user to name the deployment targets and methods
- **Workaround**: Supply instructions for common platforms

## Recovery Procedures

### Partial Stage Completion

**Scenario**: A stage was interrupted partway through

**Recovery Steps**:
1. Load the stage's plan file
2. Find the last finished step (the last [x] checkbox)
3. Resume at the next unfinished step
4. Check that every earlier step is really complete
5. Carry on with execution as usual

### Corrupted State File

**Scenario**: `state.md` is corrupted or inconsistent

**Recovery Steps**:
1. Make a backup: `state.md.backup`
2. Ask the user which stage they are really on
3. Rebuild the state file from scratch
4. Mark stages as completed according to the artifacts that exist
5. Resume at the current stage

### Missing Artifacts

**Scenario**: Artifacts required from an earlier stage are absent

**Recovery Steps**:
1. Work out which artifacts are absent
2. Decide whether they can be regenerated
3. If yes: Go back to that stage and regenerate the artifacts
4. If no: Ask the user to supply the information by hand
5. Record the gap in `audit.md`

### User Wants to Restart Stage

**Scenario**: The user dislikes the results of a stage and wants it redone

**Recovery Steps**:
1. Confirm the user wants a restart (data will be lost)
2. Archive the existing artifacts: `{artifact}.backup`
3. Reset the stage status in `state.md`
4. Clear the stage checkboxes in the plan files
5. Run the stage again from the start

### User Wants to Skip Stage

**Scenario**: The user wants to skip a stage that had been planned

**Recovery Steps**:
1. Confirm the user understands the implications
2. Record the reason for skipping in `audit.md`
3. Mark the stage as "SKIPPED" in `state.md`
4. Move on to the next stage
5. Note: Later stages may hit problems if dependencies are missing

## Escalation Guidelines

### When to Ask for User Help

**Immediately**:
- User input that is contradictory or ambiguous
- Required information is missing
- Technical constraints the AI cannot resolve
- Decisions that call for business judgment

**After Attempting Resolution**:
- The same step keeps failing
- Complex technical problems
- Unusual project structures
- Integration with outside systems

### When to Suggest Starting Over

**Consider Fresh Start If**:
- Errors have appeared in several stages
- The state file is badly corrupted
- The user's requirements have changed a great deal
- An architectural decision has to be reversed
- The user cannot supply the missing information
- Artifacts disagree with each other across phases

**Before Starting Over**:
1. Archive all work done so far
2. Record the lessons learned
3. Decide what to keep
4. Get the user's confirmation
5. Draft a new execution plan

## Session Resumption Errors

### Missing Artifacts During Resumption

**Error**: Artifacts required from earlier stages are absent
- **Cause**: Files were deleted, moved, or never created
- **Solution**: 
  1. Find which stage produced the absent artifacts
  2. Check whether that stage is marked complete in state.md
  3. If it is marked complete yet artifacts are absent: Regenerate that stage
  4. If it is not marked complete: Resume from that stage
- **Recovery**: Go back to the stage that produces the absent artifacts and run it again

**Error**: An artifact file exists but is empty or corrupted
- **Cause**: A write was interrupted, hand edits, file system trouble
- **Solution**:
  1. Back up the corrupted file
  2. Try to regenerate it from the stage that produces it
  3. If it cannot be regenerated: Ask the user for the information needed to recreate it
- **Recovery**: Run again the stage that produces the artifact

### Inconsistent State During Resumption

**Error**: state.md shows a stage as complete but its artifacts do not exist
- **Cause**: The state file was updated but artifact generation failed
- **Solution**:
  1. Mark the stage as incomplete in state.md
  2. Run the stage again to generate the artifacts
  3. Confirm the artifacts exist before marking it complete
- **Recovery**: Reset the stage status and run it again

**Error**: Artifacts exist but state.md shows the stage as incomplete
- **Cause**: Artifact generation worked but the state update failed
- **Solution**:
  1. Confirm the artifacts are complete and valid
  2. Update state.md to mark the stage complete
  3. Move on to the next stage
- **Recovery**: Update the state file so it matches the real completion

**Error**: Several stages are marked as "current" in state.md
- **Cause**: State file corruption, hand edits
- **Solution**:
  1. Look over the artifacts to learn the real progress
  2. Ask the user which stage they are really on
  3. Fix state.md so it shows a single current stage
- **Recovery**: Rebuild the state file from the artifacts that exist

### Context Loading Errors

**Error**: Required context from earlier stages cannot be loaded
- **Cause**: Missing files, damaged content, wrong file paths
- **Solution**:
  1. List the artifacts the current stage needs
  2. Check which of them are missing or damaged
  3. Regenerate the missing artifacts or ask the user for the information
- **Recovery**: Finish the prerequisite stages before resuming the current stage

**Error**: Loaded artifacts hold information that contradicts itself
- **Cause**: Hand edits, several people working, updates left unfinished
- **Solution**:
  1. Find the contradictions and show them to the user
  2. Ask the user which information is right
  3. Update the artifacts to settle the contradictions
- **Recovery**: Reconcile the contradictions before going further

### Resumption Best Practices

1. **Always validate state**: Check that state.md agrees with the artifacts that exist
2. **Load incrementally**: Load artifacts one stage at a time and validate each
3. **Fail fast**: Stop at once when critical artifacts are missing
4. **Communicate clearly**: Tell the user exactly what is missing and why it is required
5. **Offer options**: Regenerate, supply by hand, or begin afresh
6. **Document recovery**: Record every recovery action in audit.md

## Logging Requirements

### Error Logging Format

```markdown
## Failure - [Stage Name]
**Timestamp**: [ISO timestamp]
**Error Type**: [Critical/High/Medium/Low]
**Description**: [What went wrong]
**Cause**: [Why it happened]
**Resolution**: [How it was resolved]
**Impact**: [Effect on workflow]

---
```

### Recovery Logging Format

```markdown
## Remedy - [Stage Name]
**Timestamp**: [ISO timestamp]
**Issue**: [What needed recovery]
**Recovery Steps**: [What was done]
**Outcome**: [Result of recovery]
**Artifacts Affected**: [List of files]

---
```

## Prevention Best Practices

1. **Validate Early**: Check inputs and dependencies before work begins
2. **Checkpoint Often**: Tick the checkboxes right after finishing steps
3. **Communicate Clearly**: Say what you are doing and the reason
4. **Ask Questions**: Do not assume - clear up ambiguities straight away
5. **Document Everything**: Record every decision and change in `audit.md`
