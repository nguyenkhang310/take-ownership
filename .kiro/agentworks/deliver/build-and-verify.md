# Build and Verify

**Purpose**: Build all of the units and run the full testing strategy

## Prerequisites
- Implementation must be finished for every unit
- Every code artifact must already exist
- The project is ready for building and testing

---

## Step 1: Analyze Testing Requirements

Look over the project and choose a suitable testing strategy among these kinds:
- **Unit tests**: Already produced for each unit during implementation
- **Integration tests**: Exercise the interplay between units/services
- **Performance tests**: Checks of load, stress, and scalability limits
- **End-to-end tests**: Whole user workflows
- **Contract tests**: Validation of API contracts between services
- **Security tests**: Scanning for vulnerabilities plus penetration testing

---

## Step 2: Generate Build Instructions

Write `agentworks-docs/deliver/build-and-verify/build-instructions.md`:

```markdown
# Build Instructions

## Prerequisites
- **Build Tool**: [Tool name and version]
- **Dependencies**: [List all required dependencies]
- **Environment Variables**: [List required env vars]
- **System Requirements**: [OS, memory, disk space]

## Build Steps

### 1. Install Dependencies
\`\`\`bash
[Command to install dependencies]
# Example: npm install, mvn dependency:resolve, pip install -r requirements.txt
\`\`\`

### 2. Configure Environment
\`\`\`bash
[Commands to set up environment]
# Example: export variables, configure credentials
\`\`\`

### 3. Build All Units
\`\`\`bash
[Command to build all units]
# Example: mvn clean install, npm run build
\`\`\`

### 4. Verify Build Success
- **Expected Output**: [Describe successful build output]
- **Build Artifacts**: [List generated artifacts and locations]
- **Common Warnings**: [Note any acceptable warnings]

## Troubleshooting

### Build Fails with Dependency Errors
- **Cause**: [Common causes]
- **Solution**: [Step-by-step fix]

### Build Fails with Compilation Errors
- **Cause**: [Common causes]
- **Solution**: [Step-by-step fix]
```

---

## Step 3: Generate Unit Test Execution Instructions

Write `agentworks-docs/deliver/build-and-verify/unit-test-instructions.md`:

```markdown
# Unit Test Execution

## Run Unit Tests

### 1. Execute All Unit Tests
\`\`\`bash
[Command to run all unit tests]
# Example: mvn test, npm test, pytest tests/unit
\`\`\`

### 2. Review Test Results
- **Expected**: [X] tests pass, 0 failures
- **Test Coverage**: [Expected coverage percentage]
- **Test Report Location**: [Path to test reports]

### 3. Fix Failing Tests
If tests fail:
1. Review test output in [location]
2. Identify failing test cases
3. Fix code issues
4. Rerun tests until all pass
```

---

## Step 4: Generate Integration Test Instructions

Write `agentworks-docs/deliver/build-and-verify/integration-test-instructions.md`:

```markdown
# Integration Test Instructions

## Purpose
Check how units/services interact, making sure they cooperate correctly.

## Test Scenarios

### Scenario 1: [Unit A] → [Unit B] Integration
- **Description**: [What is being tested]
- **Setup**: [Required test environment setup]
- **Test Steps**: [Step-by-step test execution]
- **Expected Results**: [What should happen]
- **Cleanup**: [How to clean up after test]

### Scenario 2: [Unit B] → [Unit C] Integration
[Similar structure]

## Setup Integration Test Environment

### 1. Start Required Services
\`\`\`bash
[Commands to start services]
# Example: docker-compose up, start test database
\`\`\`

### 2. Configure Service Endpoints
\`\`\`bash
[Commands to configure endpoints]
# Example: export API_URL=http://localhost:8080
\`\`\`

## Run Integration Tests

### 1. Execute Integration Test Suite
\`\`\`bash
[Command to run integration tests]
# Example: mvn integration-test, npm run test:integration
\`\`\`

### 2. Verify Service Interactions
- **Test Scenarios**: [List key integration test scenarios]
- **Expected Results**: [Describe expected outcomes]
- **Logs Location**: [Where to check logs]

### 3. Cleanup
\`\`\`bash
[Commands to clean up test environment]
# Example: docker-compose down, stop test services
\`\`\`
```

---

## Step 5: Generate Performance Test Instructions (If Applicable)

Write `agentworks-docs/deliver/build-and-verify/performance-test-instructions.md`:

```markdown
# Performance Test Instructions

## Purpose
Confirm the system holds up under load and satisfies its requirements.

## Performance Requirements
- **Response Time**: < [X]ms for [Y]% of requests
- **Throughput**: [X] requests/second
- **Concurrent Users**: Support [X] concurrent users
- **Error Rate**: < [X]%

## Setup Performance Test Environment

### 1. Prepare Test Environment
\`\`\`bash
[Commands to set up performance testing]
# Example: scale services, configure load balancers
\`\`\`

### 2. Configure Test Parameters
- **Test Duration**: [X] minutes
- **Ramp-up Time**: [X] seconds
- **Virtual Users**: [X] users

## Run Performance Tests

### 1. Execute Load Tests
\`\`\`bash
[Command to run load tests]
# Example: jmeter -n -t test.jmx, k6 run script.js
\`\`\`

### 2. Execute Stress Tests
\`\`\`bash
[Command to run stress tests]
# Example: gradually increase load until failure
\`\`\`

### 3. Analyze Performance Results
- **Response Time**: [Actual vs Expected]
- **Throughput**: [Actual vs Expected]
- **Error Rate**: [Actual vs Expected]
- **Bottlenecks**: [Identified bottlenecks]
- **Results Location**: [Path to performance reports]

## Performance Optimization

If performance falls short of the requirements:
1. Find bottlenecks using the test results
2. Tune code/queries/configurations
3. Rerun the tests to confirm the gains
```

---

## Step 6: Generate Additional Test Instructions (As Needed)

Write more test instruction files according to what the project needs:

### Contract Tests (For Microservices)
Write `agentworks-docs/deliver/build-and-verify/contract-test-instructions.md`:
- Confirm API contracts hold between services
- Contract testing driven by consumers
- Validation of schemas

### Security Tests
Write `agentworks-docs/deliver/build-and-verify/security-test-instructions.md`:
- Scanning for vulnerabilities
- Security checks on dependencies
- Tests of authentication/authorization
- Tests of input validation

### End-to-End Tests
Write `agentworks-docs/deliver/build-and-verify/e2e-test-instructions.md`:
- Tests covering entire user workflows
- Scenarios spanning several services
- Tests of the UI (if applicable)

---

## Step 7: Generate Test Summary

Write `agentworks-docs/deliver/build-and-verify/build-and-verify-summary.md`:

```markdown
# Build and Verify Summary

## Build Status
- **Build Tool**: [Tool name]
- **Build Status**: [Success/Failed]
- **Build Artifacts**: [List artifacts]
- **Build Time**: [Duration]

## Test Execution Summary

### Unit Tests
- **Total Tests**: [X]
- **Passed**: [X]
- **Failed**: [X]
- **Coverage**: [X]%
- **Status**: [Pass/Fail]

### Integration Tests
- **Test Scenarios**: [X]
- **Passed**: [X]
- **Failed**: [X]
- **Status**: [Pass/Fail]

### Performance Tests
- **Response Time**: [Actual] (Target: [Expected])
- **Throughput**: [Actual] (Target: [Expected])
- **Error Rate**: [Actual] (Target: [Expected])
- **Status**: [Pass/Fail]

### Additional Tests
- **Contract Tests**: [Pass/Fail/N/A]
- **Security Tests**: [Pass/Fail/N/A]
- **E2E Tests**: [Pass/Fail/N/A]

## Overall Status
- **Build**: [Success/Failed]
- **All Tests**: [Pass/Fail]
- **Ready for Operate**: [Yes/No]

## Next Steps
[If all pass]: Ready to move ahead to Operate phase for deployment planning
[If failures]: Address failing tests and rebuild
```

---

## Step 8: Update State Tracking

Modify `agentworks-docs/state.md`:
- Set the Build and Verify stage to complete
- Bring the current status up to date

---

## Step 9: Present Results to User

Present the completion message in this layout:
     1. **Completion Announcement** (mandatory): Always begin the message with this:

```markdown
# Build and Verify Complete
```

     2. **AI Summary** (optional): Provide a bullet-point summary, structured, of the build and verify results
        - Format: "Build and verify has completed with the following results:"
        - Report the build status and its artifacts
        - Give the test outcomes for each category (unit, integration, performance, etc.)
        - Name the instruction files that were produced
        - DO NOT put any workflow instructions in it, such as "before we proceed", "let me know", "please review" or "proceed to next phase"
        - Keep it factual and about the content only
     3. **Formatted Workflow Message** (mandatory): Always end the message with exactly this format:

```markdown
> **<u>**REVIEW NEEDED:**</u>**  
> Please inspect the build and verify summary at: `agentworks-docs/deliver/build-and-verify/build-and-verify-summary.md`



> **<u>**WHAT COMES NEXT?**</u>**
>
> **Your options:**
>
> **REVISE** - Request edits to the build and test instructions based on your review
> **APPROVE AND PROCEED** - Approve build and verify results and move on to **Operate**

---
```

---

## Step 10: Log Interaction

**MANDATORY**: Record the completion of this stage in `agentworks-docs/audit.md`:

```markdown
## Build and Verify Stage
**Timestamp**: [ISO timestamp]
**Build Status**: [Success/Failed]
**Test Status**: [Pass/Fail]
**Files Generated**:
- build-instructions.md
- unit-test-instructions.md
- integration-test-instructions.md
- performance-test-instructions.md
- build-and-verify-summary.md

---
```
