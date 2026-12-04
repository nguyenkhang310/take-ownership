# Mid-Flow Changes and Stage Management

## Overview

While the workflow is running, users may ask to alter the execution plan or how a stage runs. This document explains how to deal with such requests safely and well.

---

## Types of Mid-Flow Changes

### 1. Adding a Skipped Stage

**Scenario**: The user wants to bring in a stage that was skipped at first

**Example**: "On second thought, I want user stories after all, even though that stage was skipped"

**Handling**:
1. **Confirm Request**: "You want to add the User Stories stage. It will produce user stories and personas. Confirm?"
2. **Check Dependencies**: Verify that every prerequisite stage is complete
3. **Update Execution Plan**: Add the stage to `execution-plan.md` along with the rationale
4. **Update State**: Mark the stage as "PENDING" in `state.md`
5. **Execute Stage**: Follow the usual stage execution process
6. **Log Change**: Record it in `audit.md` with a timestamp and the reason

**Considerations**:
- Later stages that could use the new artifacts may need updating
- Existing artifacts may need revising to absorb the new information
- The timeline gets longer

---

### 2. Skipping a Planned Stage

**Scenario**: The user wants to skip a stage that was scheduled to execute

**Example**: "Let's leave out the Non-Functional Requirements Design stage for now"

**Handling**:
1. **Confirm Request**: "You want to skip Non-Functional Requirements Design. That means no NFR patterns or logical components will be worked in. Confirm?"
2. **Warn About Impact**: Explain what will be absent and what could follow from it
3. **Get Explicit Confirmation**: The user must explicitly confirm that they understand the impact
4. **Update Execution Plan**: Mark the stage as "SKIPPED" and give the reason
5. **Update State**: Mark the stage as "SKIPPED" in `state.md`
6. **Adjust Later Stages**: Point out that later stages may need manual setup
7. **Log Change**: Record it in `audit.md` with a timestamp and the reason

**Considerations**:
- Later stages may fail or need manual intervention
- The user takes on responsibility for the artifacts that are absent
- The stage can be added back afterward if needed

---

### 3. Restarting Current Stage

**Scenario**: The user is unhappy with how the current stage turned out and wants it redone

**Example**: "These user stories are not what I wanted. Can we begin again?"

**Handling**:
1. **Understand Concern**: "What exactly would you like to change in the stories?"
2. **Offer Options**:
   - **Option A**: Modify the existing artifacts (quicker, keeps part of the work)
   - **Option B**: Restart completely (clean slate, takes longer)
3. **If Restart Chosen**:
   - Archive the existing artifacts: `{artifact}.backup.{timestamp}`
   - Reset the stage checkboxes in the plan file
   - Mark the stage as "IN PROGRESS" in `state.md`
   - Clear the stage completion status
   - Re-execute from the beginning
4. **Log Change**: Record why the restart happened and what will differ

**Considerations**:
- Existing work is lost (though backed up)
- Dependent stages may have to be redone
- The timeline gets longer

---

### 4. Restarting Previous Stage

**Scenario**: The user wants to return and redo a stage that is already complete

**Example**: "I want to revisit the architectural decision we made earlier"

**Handling**:
1. **Assess Impact**: Identify every stage that depends on the stage being restarted
2. **Warn User**: "Restarting Solution Design will require redoing: Work Breakdown, per-unit design (all units), Implementation. Confirm?"
3. **Get Explicit Confirmation**: The user must understand the full impact
4. **If Confirmed**:
   - Archive every affected artifact
   - Reset every affected stage in `state.md`
   - Clear the checkboxes in every affected plan file
   - Go back to the stage to be restarted
   - Re-execute from that point onward
5. **Log Change**: Record the full impact and the reason for the restart

**Considerations**:
- A large amount of rework is needed
- Every dependent stage has to be redone
- The timeline grows considerably
- Weigh whether modifying is better than restarting

---

### 5. Changing Stage Detail

**Scenario**: The user wants to alter the detail level of the current or an upcoming stage

**Example**: "Let's do a thorough requirements analysis rather than a balanced one"

**Handling**:
1. **Confirm Request**: "You want to change Requirements Analysis from Balanced to Thorough detail. It will be more rigorous but take longer. Confirm?"
2. **Update Execution Plan**: Change the detail level in `delivery-planning.md`
3. **Adjust Approach**: Follow the thorough detail guidelines for the stage
4. **Update Estimates**: Tell the user the revised timeline estimate
5. **Log Change**: Record the detail change and the reason

**Considerations**:
- More detail = more time but better quality
- Less detail = quicker but details may be missed
- The level can be changed only before or during a stage, never after it completes

---

### 6. Pausing Workflow

**Scenario**: The user has to pause and come back later

**Example**: "I have to stop here and pick this up tomorrow"

**Handling**:
1. **Complete Current Step**: If possible, finish the step that is in progress
2. **Update Checkboxes**: Mark every finished step with [x]
3. **Update State**: Make sure `state.md` shows the current status
4. **Log Pause**: Record the pause point in `audit.md`
5. **Provide Resume Instructions**: "When you return, I'll detect your existing project and offer to continue from: [current stage, current step]"

**On Resume**:
1. **Detect Existing Project**: Look for `state.md`
2. **Load Context**: Read all artifacts from the completed stages
3. **Show Status**: Display the current stage and the next step
4. **Offer Options**: Continue where things were left or review earlier work
5. **Log Resume**: Record the resume point in `audit.md`

---

### 7. Changing Architectural Decision

**Scenario**: The user wants to switch from a monolith to microservices (or the other way round)

**Example**: "Actually, let's go with microservices in place of a monolith"

**Handling**:
1. **Assess Current Progress**: Establish how far the workflow has advanced
2. **Explain Impact**: 
   - Before Work Breakdown: Little impact, just update the decision
   - After Work Breakdown: Work Breakdown and all per-unit design must be redone
   - After Implementation: Substantial rework is needed
3. **Recommend Approach**:
   - Early in the workflow: Restart from the Solution Design stage
   - Late in the workflow: Consider whether modifying is feasible compared with restarting
4. **Get Confirmation**: The user must understand the full scope of the change
5. **Execute Change**: Follow the restart procedures for the affected stages

**Considerations**:
- Architectural changes ripple outward
- The earlier in the workflow, the easier the change
- The later in the workflow, weigh cost against benefit

---

### 8. Adding/Removing Units

**Scenario**: The user wants to add or remove units after Work Breakdown

**Example**: "We should split the Orders unit into Orders and Invoicing"

**Handling**:
1. **Assess Impact**: Establish which units already have completed design or code
2. **Explain Consequences**:
   - Adding a unit: Full design and code are needed for the new unit
   - Removing a unit: Its functionality has to be redistributed to other units
   - Splitting a unit: Design and code must be redone for both resulting units
3. **Update Unit Artifacts**:
   - Modify `unit-of-work.md`
   - Update `unit-of-work-dependency.md`
   - Revise `unit-of-work-story-map.md`
4. **Reset Affected Units**: Mark the affected units as needing redesign
5. **Execute Changes**: Follow the usual unit design and code process for the affected units

**Considerations**:
- Every downstream stage for those units is affected
- Other units may be affected if dependencies change
- The timeline impact depends on how many units are affected

---

## General Guidelines for Handling Changes

### Before Making Changes

1. **Understand the Request**: Ask clarifying questions on what the user wants changed and the reason
2. **Assess Impact**: Identify all affected stages, artifacts, and dependencies
3. **Explain Consequences**: Say clearly what will have to be redone and how the timeline is affected
4. **Offer Alternatives**: Modifying is sometimes better than restarting
5. **Get Explicit Confirmation**: The user must understand and accept the impact

### During Changes

1. **Archive Existing Work**: Always back up before any destructive change
2. **Update All Tracking**: Keep `state.md`, the plan files, and `audit.md` in sync
3. **Communicate Progress**: Keep the user informed about what is going on
4. **Validate Changes**: Make sure the changes are consistent across all artifacts
5. **Test Continuity**: Verify that the workflow can carry on smoothly after the changes

### After Changes

1. **Verify Consistency**: Check that all artifacts agree with the changes
2. **Update Documentation**: Make sure every reference is updated
3. **Log Completely**: Record the full change history in `audit.md`
4. **Confirm with User**: Verify that the changes meet the user's expectations
5. **Resume Workflow**: Carry on with normal execution from the new state

---

## Change Request Decision Tree

```
User requests change
    |
    ├─ Is it current stage?
    |   ├─ Yes: Can modify or restart current stage
    |   └─ No: Go to next question
    |
    ├─ Is it a completed stage?
    |   ├─ Yes: Assess impact on dependent stages
    |   |   ├─ Low impact: Modify and update dependents
    |   |   └─ High impact: Recommend restart from that stage
    |   └─ No: Go to next question
    |
    ├─ Is it adding a skipped stage?
    |   ├─ Yes: Check prerequisites, add to plan, execute
    |   └─ No: Go to next question
    |
    ├─ Is it skipping a planned stage?
    |   ├─ Yes: Warn about impact, get confirmation, skip
    |   └─ No: Go to next question
    |
    └─ Is it changing detail level?
        ├─ Yes: Update plan, adjust approach
        └─ No: Clarify request with user
```

---

## Logging Requirements

### Revision Request Log Format

```markdown
## Revision Request - [Stage Name]
**Timestamp**: [ISO timestamp]
**Request**: [What user wants to change]
**Current State**: [Where we are in workflow]
**Impact Assessment**: [What will be affected]
**User Confirmation**: [User's explicit confirmation]
**Action Taken**: [What was done]
**Artifacts Affected**: [List of files changed/reset]

---
```

---

## Best Practices

1. **Always Confirm**: Never make destructive changes without explicit user confirmation
2. **Explain Impact**: Users have to grasp the consequences before they decide
3. **Offer Options**: A change can often be handled in more than one way
4. **Archive First**: Always back up before any destructive change
5. **Update Everything**: Keep every tracking file in sync
6. **Log Thoroughly**: Record every change for the audit trail
7. **Validate After**: Make sure the workflow can continue smoothly
8. **Be Flexible**: The workflow should bend to the user's needs, not force a rigid process
