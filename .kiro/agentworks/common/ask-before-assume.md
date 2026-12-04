# Ask Before Assume Guide

## Problem Statement

AgentWorks showed overconfidence: it asked too few clarifying questions, even when the statement of project intent was complex. As a result, assumptions were made where proper requirements should have been gathered.

## Root Cause Analysis

The overconfidence came from directives in several stages that pushed toward skipping questions:

1. **Functional Design**: "Skip entire categories if not applicable"
2. **User Stories**: a line saying categories serve "as inspiration, NOT as mandatory checklist"
3. **Requirements Analysis**: similar wording that favored minimal questioning
4. **Non-Functional Requirements**: "Only if" conditions that pushed away careful analysis

These directives told the AI to avoid questions instead of encouraging thorough requirements gathering.

## Solution Implemented

### Revised Question Generation Philosophy

**PREVIOUS APPROACH**: "Only ask questions if absolutely necessary"
**CURRENT APPROACH**: "When in doubt, ask the question - overconfidence leads to poor outcomes"

### Key Changes Made

#### 1. Requirements Analysis Stage
- The earlier "only if needed" stance became a rule: "ALWAYS create questions unless exceptionally clear"
- Four areas now get evaluated: functional, non-functional, business context, and technical context
- Stressed a proactive style of questioning

#### 2. User Stories Stage
- Dropped the "skip entire categories" directive
- Added broad question categories that must be evaluated
- Tightened the requirements for analyzing answers
- Made the mandate for follow-up questions stronger

#### 3. Functional Design Stage
- Swapped "only if" conditions for a comprehensive evaluation
- New question categories: data flow, integration points, error handling
- Made detecting and resolving ambiguity a stronger requirement

#### 4. Non-Functional Requirements Stage
- Widened the question categories past the basic non-functional requirements
- Added reliability, maintainability, and usability considerations
- Improved the analysis of answers for technical ambiguities

### New Guiding Principles

1. **Default to Asking**: whenever anything is ambiguous, ask clarifying questions
2. **Comprehensive Coverage**: go through ALL relevant categories, never leave an area out
3. **Thorough Analysis**: examine ALL user responses carefully for ambiguities
4. **Mandatory Follow-up**: ANY unclear response triggers follow-up questions
5. **No Proceeding with Ambiguity**: do not advance until ALL ambiguities are settled

## Implementation Guidelines

### For Question Generation
- Evaluate ALL question categories, do not skip any
- Add a question anywhere an answer would lift quality
- Include the full set of question categories in every stage
- Lean toward including a question rather than leaving it out

### For Answer Analysis
- Flag vague replies such as "depends", "maybe", "not sure", "mix of", or "somewhere between"
- Catch terms nobody defined and mentions of concepts from outside the project
- Identify answers that contradict each other or are incomplete
- Turn ANY ambiguity into a follow-up question

### For Follow-up Questions
- Create separate clarification files whenever ambiguities are found
- Ask pointed questions that resolve each ambiguity
- do not proceed while ANY unclear response remains unclarified; ALL of them need answers first
- Be thorough - over-clarifying beats under-clarifying

## Quality Assurance

### Red Flags to Watch For
- Stages that finish without any question on complex projects
- Advancing despite vague or ambiguous user replies
- Skipping whole question categories with no justification
- Making assumptions in place of asking for clarification

### Success Indicators
- A number of clarifying questions that fits the project's complexity
- User responses get examined closely, and follow-up questions appear whenever needed
- Clear, unambiguous requirements before implementation starts
- Fewer changes needed in later stages thanks to better clarification up front

## Maintenance

Refer to this guide when:
- Adding new stages to AgentWorks
- Changing the instructions of existing stages
- Auditing AgentWorks behavior for signs of overconfidence
- Training team members on the question generation principles of AgentWorks

## Key Takeaway

**Asking too many questions is better than acting on wrong assumptions.** Clarifying up front costs far less than building the wrong solution on the strength of assumptions.
