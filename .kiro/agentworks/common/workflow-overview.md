# AgentWorks Flexible Workflow Overview

**Purpose**: Technical reference that lets the AI model and developers grasp the whole structure of the workflow.

**Note**: Related content lives in greeting.md (the user greeting) and README.md (documentation). The overlap is INTENTIONAL - every file has its own job:
- **This file**: Detailed technical reference with a Mermaid diagram, loaded into AI model context
- **greeting.md**: User-facing greeting with an ASCII diagram
- **README.md**: Human-readable documentation for the repository

## The Three-Phase Lifecycle:
• **DEFINE PHASE**: Planning and architecture (Workspace Scan + conditional phases + Delivery Planning)
• **DELIVER PHASE**: Design, implementation, build and verify (per-unit design + Implementation + Build & Verify)
• **OPERATE PHASE**: Placeholder for deployment and monitoring workflows to come

## The Flexible Workflow:
• **Workspace Scan** (always) → **Codebase Analysis** (brownfield only) → **Requirements Analysis** (always, right-sized detail) → **Conditional Phases** (as needed) → **Delivery Planning** (always) → **Implementation** (always, per-unit) → **Build and Verify** (always)

## How It Works:
• **The AI examines** your request, your workspace, and the complexity involved to decide which stages are required
• **These stages always execute**: Workspace Scan, Requirements Analysis (right-sized detail), Delivery Planning, Implementation (per-unit), Build and Verify
• **Every other stage is conditional**: Codebase Analysis, User Stories, Solution Design, Work Breakdown, per-unit design stages (Functional Design, Non-Functional Requirements, Non-Functional Requirements Design, Infrastructure Design)
• **No fixed sequences**: Stages run in whatever order suits your particular task

## Your Team's Role:
• **Answer questions** in dedicated question files by filling [Response]: tags with letter choices (A, B, C, D, E)
• **Option E available**: Pick "Other" and describe your own answer if none of the given options fit
• **Work as a team** to review and approve every phase before moving on
• **Decide together** on the architectural approach when it is needed
• **Important**: This is a team effort - bring in the relevant stakeholders for each phase

## AgentWorks Three-Phase Workflow:

```mermaid
flowchart TD
    Start(["User Request"])
    
    subgraph DEFINE["DEFINE PHASE"]
        WS["Workspace Scan<br/><b>ALWAYS</b>"]
        CA["Codebase Analysis<br/><b>CONDITIONAL</b>"]
        RA["Requirements Analysis<br/><b>ALWAYS</b>"]
        Stories["User Stories<br/><b>CONDITIONAL</b>"]
        DP["Delivery Planning<br/><b>ALWAYS</b>"]
        SolDesign["Solution Design<br/><b>CONDITIONAL</b>"]
        WorkBrk["Work Breakdown<br/><b>CONDITIONAL</b>"]
    end
    
    subgraph DELIVER["DELIVER PHASE"]
        FD["Functional Design<br/><b>CONDITIONAL</b>"]
        NFRQ["Non-Functional Requirements<br/><b>CONDITIONAL</b>"]
        NFRDS["Non-Functional Requirements Design<br/><b>CONDITIONAL</b>"]
        ID["Infrastructure Design<br/><b>CONDITIONAL</b>"]
        IMPL["Implementation<br/><b>ALWAYS</b>"]
        BV["Build and Verify<br/><b>ALWAYS</b>"]
    end
    
    subgraph OPERATE["OPERATE PHASE"]
        OPR["Operate<br/><b>PLACEHOLDER</b>"]
    end
    
    Start --> WS
    WS -.-> CA
    WS --> RA
    CA --> RA
    
    RA -.-> Stories
    RA --> DP
    Stories --> DP
    
    DP -.-> SolDesign
    DP -.-> WorkBrk
    SolDesign -.-> WorkBrk
    WorkBrk --> FD
    FD -.-> NFRQ
    NFRQ -.-> NFRDS
    NFRDS -.-> ID
    
    DP --> IMPL
    FD --> IMPL
    NFRQ --> IMPL
    NFRDS --> IMPL
    ID --> IMPL
    IMPL -.->|Next Unit| FD
    IMPL --> BV
    BV -.-> OPR
    BV --> End(["Complete"])
    
    style WS fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style DP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff

    style IMPL fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BV fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style OPR fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style CA fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style Stories fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style SolDesign fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000

    style WorkBrk fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style FD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style NFRQ fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style NFRDS fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style ID fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style DEFINE fill:#BBDEFB,stroke:#1565C0,stroke-width:3px, color:#000
    style DELIVER fill:#C8E6C9,stroke:#2E7D32,stroke-width:3px, color:#000
    style OPERATE fill:#FFF59D,stroke:#F57F17,stroke-width:3px, color:#000
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    
    linkStyle default stroke:#333,stroke-width:2px
```

**Stage Descriptions:**

**DEFINE PHASE** - Planning and Architecture
- Workspace Scan: Examine the workspace state and project type (ALWAYS)
- Codebase Analysis: Examine the existing codebase (CONDITIONAL - Brownfield only)
- Requirements Analysis: Collect and validate requirements (ALWAYS - Right-sized detail)
- User Stories: Write user stories and personas (CONDITIONAL)
- Delivery Planning: Produce the execution plan (ALWAYS)
- Solution Design: High-level component identification and service layer design (CONDITIONAL)
- Work Breakdown: Split the system into units of work (CONDITIONAL)

**DELIVER PHASE** - Design, Implementation, Build and Verify
- Functional Design: Detailed business logic design for each unit (CONDITIONAL, per-unit)
- Non-Functional Requirements: Establish the NFRs and pick the tech stack (CONDITIONAL, per-unit)
- Non-Functional Requirements Design: Work NFR patterns and logical components into the design (CONDITIONAL, per-unit)
- Infrastructure Design: Map the design onto real infrastructure services (CONDITIONAL, per-unit)
- Implementation: Produce code in two parts, Part 1 - Planning and Part 2 - Generation (ALWAYS, per-unit)
- Build and Verify: Build every unit and carry out thorough testing (ALWAYS)

**OPERATE PHASE** - Placeholder
- Operate: Placeholder for deployment and monitoring workflows to come (PLACEHOLDER)

**Key Principles:**
- A phase executes only when it adds value
- Each phase is evaluated on its own
- DEFINE concentrates on "what" and "why"
- DELIVER concentrates on "how" plus "build and verify"
- OPERATE is a placeholder reserved for later growth
- Simple changes can skip the conditional DEFINE stages
- Complex changes receive the full DEFINE and DELIVER treatment
