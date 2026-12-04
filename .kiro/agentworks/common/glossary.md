# AgentWorks Glossary

## Core Terminology

### Phase vs Stage

**Phase**: One of the three top-level lifecycle phases in AgentWorks
- **DEFINE PHASE** - Planning & Architecture (the WHAT and the WHY)
- **DELIVER PHASE** - Design, Implementation & Test (HOW)
- **OPERATE PHASE** - Deployment & Monitoring (future expansion)

**Stage**: A single workflow activity that sits inside a phase
- Examples: Context Check stage, Requirements Check stage, Implementation stage
- A stage has its own prerequisites, steps, and outputs
- A stage is either ALWAYS-EXECUTE or CONDITIONAL

**Usage Examples**:
- [OK] "The DELIVER phase contains 7 stages"
- [OK] "The Implementation stage is always executed"
- [OK] "We're in the DEFINE phase, executing the Requirements Check stage"
- [NO] "The Requirements Check phase" (should be "stage")
- [NO] "The DELIVER stage" (should be "phase")

## Three-Phase Lifecycle

### DEFINE PHASE
**Purpose**: Planning and architectural decisions  
**Focus**: Decide WHAT to build and WHY  
**Location**: `define/` directory

**Stages**:
- Workspace Scan (ALWAYS)
- Codebase Analysis (CONDITIONAL - Brownfield only)
- Requirements Analysis (ALWAYS - Right-Sized Detail)
- User Stories (CONDITIONAL)
- Delivery Planning (ALWAYS)
- Solution Design (CONDITIONAL)
- Work Breakdown (CONDITIONAL)

**Outputs**: Requirements, user stories, architecture decisions, and unit definitions

### DELIVER PHASE
**Purpose**: Detailed design and implementation  
**Focus**: Decide HOW to build it  
**Location**: `deliver/` directory

**Stages**:
- Functional Design (CONDITIONAL, per-unit)
- Non-Functional Requirements (CONDITIONAL, per-unit)
- Non-Functional Requirements Design (CONDITIONAL, per-unit)
- Infrastructure Design (CONDITIONAL, per-unit)
- Implementation (ALWAYS) - made up of Part 1: Planning and Part 2: Generation
- Build and Verify (ALWAYS)

**Outputs**: Design artifacts, implemented NFRs, code, and tests

### OPERATE PHASE
**Purpose**: Readiness for deployment and operation  
**Focus**: Answering how to DEPLOY and RUN it  
**Location**: `operate/` directory

**Stages**:
- Operate (PLACEHOLDER)

**Outputs**: Instructions for building, guides for deployment, monitoring configuration, and verification procedures

---

## Workflow Stages

### Always-Execute Stages
- **Workspace Scan**: First look at the workspace state and the project type
- **Requirements Analysis**: Collecting requirements (the level of detail varies with complexity)
- **Delivery Planning**: Building the execution plan that says which phases to run
- **Implementation**: A single stage split in two parts - Part 1 (Planning) drafts detailed implementation plans, and Part 2 (Generation) turns those plans plus earlier artifacts into the actual code
- **Build and Verify**: Building all units and carrying out thorough testing

### Conditional Stages
- **Codebase Analysis**: Examining the code that already exists (brownfield projects only)
- **User Stories**: Authoring stories and personas (includes Story Planning and Story Generation)
- **Solution Design**: Shaping the application's components, methods, business rules, and services
- **Work Breakdown**: Dividing the system into units of work (spans internal planning and generation sub-steps plus per-unit design)
- **Functional Design**: Business logic design independent of technology (per-unit)
- **Non-Functional Requirements**: Establishing NFRs and choosing the tech stack (per-unit)
- **Non-Functional Requirements Design**: Folding NFR patterns and logical components into the design (per-unit)
- **Infrastructure Design**: Assigning the design to real infrastructure services (per-unit)

## Solution Design Terms

- **Component**: A functional unit that carries specific responsibilities
- **Method**: A function or operation inside a component, governed by defined business rules
- **Business Rule**: Logic that controls how a method behaves and validates
- **Service**: The orchestration layer through which business logic is coordinated across components
- **Component Dependency**: How components relate to and communicate with one another

## Architecture Terms (Infrastructure)

### Unit of Work
A logical bundle of user stories formed for development purposes. This is the term used while planning and decomposing.

**Usage**: "We need to break the system down into units of work"

### Service
An independently deployable piece in a microservices architecture. Every service counts as a unit of work by itself.

**Usage**: "The Billing Service takes care of every payment operation"

### Module
A logical bundle of functionality inside one service or monolith. A module cannot be deployed on its own.

**Usage**: "The login module inside the Account Service"

### Component
A reusable piece within a service or module, such as a class, a function, or a package, that delivers one particular capability.

**Usage**: "The PhoneValidator component checks phone numbers"

## Terminology Guidelines

### When to Use Each Term

**Unit of Work**:
- During the Work Breakdown stage
- When talking about how to decompose the system
- Within planning documents and conversations
- Example: "How do we divide this into units of work?"

**Service**:
- When naming components that deploy independently
- In microservices architecture contexts
- Throughout deployment and infrastructure talks
- Example: "The Inventory Service will be deployed to ECS"

**Module**:
- When naming logical groupings inside a service
- In monolith architecture contexts
- When talking about internal organization
- Example: "The billing module produces every invoice"

**Component**:
- When referring to concrete classes, functions, or packages
- Throughout design and implementation talks
- When talking about reusable building blocks
- Example: "The ConnectionPool component manages connections"

## Stage Terminology

### Planning vs Generation
- **Planning**: Putting together a plan (questions plus checkboxes) that execution follows
- **Generation**: Carrying out the plan to produce artifacts

Examples (each pair is a set of internal sub-steps within one stage, never separate stages):
- Story Planning → Story Generation (inside the User Stories stage)
- Unit Planning → Work Breakdown (inside the Work Breakdown stage)
- Unit Design Planning → Unit Design Drafting (inside per-unit design)
- NFR Planning → NFR Generation (inside the Non-Functional Requirements stage)
- Implementation Part 1 (Planning) → Implementation Part 2 (Generation)

### Detail Levels
- **Lean**: Fast, narrow execution suited to simple changes
- **Balanced**: Ordinary detail with the usual artifacts, aimed at typical projects
- **Thorough**: Maximum detail and every artifact, aimed at complex or high-risk projects

## Artifact Types

### Plans
Documents holding checkboxes and questions that drive execution.
- Stored in `agentworks-docs/plans/`
- Examples: `story-generation-plan.md`, `unit-of-work-plan.md`

### Artifacts
Outputs produced by carrying out plans.
- Stored in various `agentworks-docs/` subfolders
- Examples: `requirements.md`, `stories.md`, `design.md`

### State Files
Files that record workflow progress and status.
- `state.md`: Overall workflow state
- `audit.md`: Complete audit trail of every interaction

## Common Abbreviations

- **AgentWorks**: Agent-Driven Software Workflow
- **NFR**: Non-Functional Requirements
- **UOW**: Unit of Work
- **API**: Application Programming Interface
- **CDK**: Cloud Development Kit (AWS)
