# Codebase Analysis

**Purpose**: Examine the existing codebase and produce thorough design artifacts

**Execute when**: A brownfield project is detected (code already present in the workspace)

**Skip when**: The project is greenfield (no code present)

**Rerun behavior**: Whether this stage repeats is settled by Workspace Scan (workspace-scan.md). Artifacts from an earlier codebase analysis that are still current get loaded, and the stage is skipped. If they are stale (predating the last major edit to the code) or the user asks outright for a rerun, the stage runs again, bringing the artifacts back in line with the code as it is now

## Step 1: Discover Across Packages

### 1.1 Scan Workspace
- All packages, including those nobody mentioned
- Relationships between packages, read from config files
- Kinds of package: Application, CDK/Infrastructure, Models, Clients, Tests

### 1.2 Grasp the Business Context
- The central business purpose the system serves
- A business summary for every package
- An enumeration of the Business Transactions the system carries out

### 1.3 Infrastructure Discovery
- CDK packages (a package.json that lists CDK dependencies)
- Terraform sources (.tf files)
- CloudFormation (.yaml/.json templates)
- Deployment scripts

### 1.4 Discover the Build System
- Build systems: Maven, Gradle, npm
- Config files that define the build
- Dependencies among packages at build time

### 1.5 Discover the Service Architecture
- Lambda functions (handlers, triggers)
- Container services (Docker or ECS configuration)
- API definitions such as Smithy models or OpenAPI specs
- Data stores such as DynamoDB or S3

### 1.6 Analyze Code Quality
- Languages and frameworks in use
- Signals of how well tests cover the code
- Linting configurations
- CI/CD pipelines

## Step 2: Produce the Business Overview Document

Create `agentworks-docs/define/codebase-analysis/business-overview.md`:

```markdown
# Business Overview

## Business Context Diagram
[Mermaid diagram showing the Business Context]

## Business Description
- **Business Description**: [Overall Business description of what the system does]
- **Business Transactions**: [List of Business Transactions that the system implements and their descriptions]
- **Business Dictionary**: [Business dictionary terms that the system follows and their meaning]

## Component Level Business Descriptions
### [Package/Component Name]
- **Purpose**: [What it does from the business perspective]
- **Responsibilities**: [Key responsibilities]
```

## Step 3: Produce the Architecture Document

Create `agentworks-docs/define/codebase-analysis/architecture.md`:

```markdown
# System Architecture

## System Overview
[High-level description of the system]

## Architecture Diagram
[Mermaid diagram showing all packages, services, data stores, relationships]

## Component Descriptions
### [Package/Component Name]
- **Purpose**: [What it does]
- **Responsibilities**: [Key responsibilities]
- **Dependencies**: [What it depends on]
- **Type**: [Application/Infrastructure/Model/Client/Test]

## Data Flow
[Mermaid sequence diagram of key workflows]

## Integration Points
- **External APIs**: [List with purposes]
- **Databases**: [List with purposes]
- **Third-party Services**: [List with purposes]

## Infrastructure Components
- **CDK Stacks**: [List with purposes]
- **Deployment Model**: [Description]
- **Networking**: [VPC, subnets, security groups]
```

## Step 4: Produce the Code Structure Document

Create `agentworks-docs/define/codebase-analysis/code-structure.md`:

```markdown
# Code Structure

## Build System
- **Type**: [Maven/Gradle/npm]
- **Configuration**: [Key build files and settings]

## Key Classes/Modules
[Mermaid class diagram or module hierarchy]

### Existing Files Inventory
[List all source files with their purposes - these are candidates for modification in brownfield projects]

**Example format**:
- `[path/to/file]` - [Purpose/responsibility]

## Design Patterns
### [Pattern Name]
- **Location**: [Where used]
- **Purpose**: [Why used]
- **Implementation**: [How implemented]

## Critical Dependencies
### [Dependency Name]
- **Version**: [Version number]
- **Usage**: [How and where used]
- **Purpose**: [Why needed]
```

## Step 5: Produce the API Document

Create `agentworks-docs/define/codebase-analysis/api-documentation.md`:

```markdown
# API Documentation

## REST APIs
### [Endpoint Name]
- **Method**: [GET/POST/PUT/DELETE]
- **Path**: [/api/path]
- **Purpose**: [What it does]
- **Request**: [Request format]
- **Response**: [Response format]

## Internal APIs
### [Interface/Class Name]
- **Methods**: [List with signatures]
- **Parameters**: [Parameter descriptions]
- **Return Types**: [Return type descriptions]

## Data Models
### [Model Name]
- **Fields**: [Field descriptions]
- **Relationships**: [Related models]
- **Validation**: [Validation rules]
```

## Step 6: Produce the Component Inventory

Create `agentworks-docs/define/codebase-analysis/component-inventory.md`:

```markdown
# Component Inventory

## Application Packages
- [Package name] - [Purpose]

## Infrastructure Packages
- [Package name] - [CDK/Terraform] - [Purpose]

## Shared Packages
- [Package name] - [Models/Utilities/Clients] - [Purpose]

## Test Packages
- [Package name] - [Integration/Load/Unit] - [Purpose]

## Total Count
- **Total Packages**: [Number]
- **Application**: [Number]
- **Infrastructure**: [Number]
- **Shared**: [Number]
- **Test**: [Number]
```

## Step 7: Produce the Technology Stack Document

Create `agentworks-docs/define/codebase-analysis/technology-stack.md`:

```markdown
# Technology Stack

## Programming Languages
- [Language] - [Version] - [Usage]

## Frameworks
- [Framework] - [Version] - [Purpose]

## Infrastructure
- [Service] - [Purpose]

## Build Tools
- [Tool] - [Version] - [Purpose]

## Testing Tools
- [Tool] - [Version] - [Purpose]
```

## Step 8: Produce the Dependencies Document

Create `agentworks-docs/define/codebase-analysis/dependencies.md`:

```markdown
# Dependencies

## Internal Dependencies
[Mermaid diagram showing package dependencies]

### [Package A] depends on [Package B]
- **Type**: [Compile/Runtime/Test]
- **Reason**: [Why dependency exists]

## External Dependencies
### [Dependency Name]
- **Version**: [Version]
- **Purpose**: [Why used]
- **License**: [License type]
```

## Step 9: Produce the Code Quality Assessment

Create `agentworks-docs/define/codebase-analysis/code-quality-assessment.md`:

```markdown
# Code Quality Assessment

## Test Coverage
- **Overall**: [Percentage or Good/Fair/Poor/None]
- **Unit Tests**: [Status]
- **Integration Tests**: [Status]

## Code Quality Indicators
- **Linting**: [Configured/Not configured]
- **Code Style**: [Consistent/Inconsistent]
- **Documentation**: [Good/Fair/Poor]

## Technical Debt
- [Issue description and location]

## Patterns and Anti-patterns
- **Good Patterns**: [List]
- **Anti-patterns**: [List with locations]
```

## Step 10: Write the Timestamp File

Create `agentworks-docs/define/codebase-analysis/codebase-analysis-timestamp.md`:

```markdown
# Codebase Analysis Metadata

**Analysis Date**: [ISO timestamp]
**Analyzer**: AgentWorks
**Workspace**: [Workspace path]
**Total Files Analyzed**: [Number]

## Artifacts Generated
- [x] architecture.md
- [x] code-structure.md
- [x] api-documentation.md
- [x] component-inventory.md
- [x] technology-stack.md
- [x] dependencies.md
- [x] code-quality-assessment.md
```

## Step 11: Refresh State Tracking

Update `agentworks-docs/state.md`:

```markdown
## Codebase Analysis Status
- [x] Codebase Analysis - Completed on [timestamp]
- **Artifacts Location**: agentworks-docs/define/codebase-analysis/
```

## Step 12: Show the Completion Message to the User

```markdown
# Codebase Analysis Complete

[AI-generated summary of key findings from analysis in the form of bullet points]

> **<u>**REVIEW NEEDED:**</u>**  
> Please inspect the codebase analysis artifacts at: `agentworks-docs/define/codebase-analysis/`

> **<u>**WHAT COMES NEXT?**</u>**
>
> **Your options:**
>
> **REVISE** - Request edits to the codebase analysis if required
> **APPROVE AND PROCEED** - Approve analysis and move on to **Requirements Analysis**
```

## Step 13: Hold for User Approval

- **MANDATORY**: Do not move on until the user explicitly approves
- **MANDATORY**: Write the user's reply to audit.md, with the complete raw input
