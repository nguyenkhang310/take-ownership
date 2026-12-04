# Essential Security Rules

## Overview
Every AgentWorks phase falls under the security rules that follow, which are MANDATORY cross-cutting constraints. Treat them as hard requirements rather than suggestions; stages MUST apply them whenever they write questions, produce design artifacts, generate code, or present completion messages.

**Enforcement**: In each stage where these rules are relevant, the model MUST verify compliance before the stage completion message reaches the user.

### Blocking Security Finding Behavior
When a **blocking security finding** exists, the following happens:
1. The stage completion message MUST include the finding under a "Security Findings" section, naming the SEC rule ID and describing the problem
2. The stage MUST NOT offer the "PROCEED TO NEXT STAGE" option until every blocking finding has been resolved
3. The model MUST present the "REVISE" option alone, with a plain explanation of what needs to change
4. The finding MUST be written to `agentworks-docs/audit.md` along with the SEC rule ID, a description, and the stage context

Should a SEC rule be irrelevant to the current project (e.g., SEC-01 when there are no data stores), record it as **N/A** in the compliance summary - N/A does not count as a blocking finding.

### Default Enforcement
Rules in this document are **blocking** by default. Failing to meet a rule's verification criteria produces a blocking security finding - handle it with the blocking finding behavior above.

### Verification Criteria Format
Verification items in this file are ordinary bullets describing compliance checks. They are not the same thing as the `- [ ]` / `- [x]` progress-tracking checkboxes in stage plan files. While reviewing, rate each item as compliant or non-compliant.

---

## Rule SEC-01: Encryption at Rest and in Transit

**Rule**: A data persistence store of any kind (databases, object storage, file systems, caches, or the like) MUST have:
- At-rest encryption switched on, backed by a managed key service or by customer-managed keys
- Enforced encryption in transit (TLS 1.2+ on all traffic entering or leaving the store)

**Verification**:
- Every storage resource definition includes an encryption configuration block
- No database connection string depends on an unencrypted protocol
- Object storage applies encryption at rest and, via policy, rejects requests that do not use TLS
- Database instances encrypt their storage and insist on TLS connections

---

## Rule SEC-02: Access Logging on Network Intermediaries

**Rule**: Access logging MUST be turned on for any network-facing intermediary that handles external traffic. Included:
- Load balancers → access logs delivered to a persistent store
- API gateways → execution and access logs delivered to a centralized log service
- CDN distributions → standard or real-time logs

**Verification**:
- No load balancer resource is defined lacking access logging
- Each API gateway stage definition has access logging set up
- No CDN distribution is defined lacking a logging configuration

---

## Rule SEC-03: Application-Level Logging

**Rule**: Each application component that gets deployed MUST include structured logging infrastructure:
- A logging framework MUST be configured
- Output from logging MUST flow to a centralized log service
- Every log record MUST contain a timestamp, a correlation/request ID, a log level, and a message
- Passwords, tokens, and PII (sensitive data) MUST NOT appear in logs

**Verification**:
- All service/function entry points are wired to a configured logger
- Production code does not rely on ad-hoc logging statements as the primary logging mechanism
- The logging configuration routes output to a centralized log service
- Logs contain no secrets, tokens, or PII

---

## Rule SEC-04: HTTP Security Headers for Web Applications

**Rule**: Every endpoint serving HTML MUST send these HTTP response headers:

| Header | Required Value |
|---|---|
| `Content-Security-Policy` | A restrictive policy (minimum: `default-src 'self'`) |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` (use `SAMEORIGIN` if framing is required) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |

**Note**: `X-XSS-Protection` is deprecated in modern browsers, so use `Content-Security-Policy` rather than that header.

**Verification**:
- Middleware or a response interceptor adds all of the required headers
- The CSP avoids `unsafe-inline` and `unsafe-eval`, unless documented reasoning supports their use
- The HSTS max-age value reaches 31536000 (1 year) or more

---

## Rule SEC-05: Input Validation on All API Parameters

**Rule**: All API endpoints (REST, GraphQL, gRPC, WebSocket) MUST check every incoming parameter before acting on it. The checks MUST include:
- **Type checking**: Turn away unexpected types
- **Length/size bounds**: Cap string lengths and the sizes of arrays and payloads
- **Format validation**: Check structured values like emails, dates, and IDs against allowlists written as a regex or a schema
- **Sanitization**: Escape or refuse HTML/script content in user-provided strings, to prevent XSS
- **Injection prevention**: Build every database operation on parameterized queries (never on string concatenation)

**Verification**:
- Each API handler goes through a validation library or schema
- SQL, NoSQL, and OS commands are free of concatenated raw user input
- String inputs have explicit max-length constraints
- Request body size limits are configured in the framework or at the gateway

---

## Rule SEC-06: Least-Privilege Access Policies

**Rule**: All identity and access management policies, roles, and permission boundaries MUST follow least privilege:
- Name exact resource identifiers - NEVER use wildcard resources, except where the API lacks resource-level permissions (record the exception)
- Specify exact actions - NEVER use wildcard actions
- Add conditions to narrow the scope wherever feasible
- Put read permissions and write permissions into distinct policy statements

**Verification**:
- No policy contains wildcard actions or resources lacking a documented exception
- No service role grants more than the service actually calls
- Managed policies take precedence over inline policies where feasible
- Every role has a trust policy restricted to the specific service or account

---

## Rule SEC-07: Restrictive Network Configuration

**Rule**: Network configurations of every kind (security groups, network ACLs, route tables) MUST be deny-by-default:
- Firewall rules: Open just the ports the application requires
- Inbound rules are barred from using source `0.0.0.0/0`, apart from public-facing load balancers on ports 80/443
- Outbound rules are barred from permitting `0.0.0.0/0` on every port unless explicitly justified
- Private subnets MUST NOT contain routes straight to an internet gateway
- Reach cloud services through private endpoints wherever they exist

**Verification**:
- No firewall rule allows inbound `0.0.0.0/0` on any port except 80/443 on a public load balancer
- Firewall rules for databases and applications restrict the source to particular CIDR blocks or security group references
- Private subnets route outbound traffic via a NAT gateway (not an internet gateway)
- High-traffic calls to cloud services go through private endpoints

---

## Rule SEC-08: Application-Level Access Control

**Rule**: Any application endpoint that reads or modifies a resource MUST perform authorization checks in the application layer:
- **Deny by default**: Each route/endpoint MUST demand authentication, except those explicitly declared public
- **Object-level authorization**: A request that identifies a resource by ID MUST verify that the user/principal making it owns that resource or has been granted access (prevent IDOR)
- **Function-level authorization**: Administrative or privileged operations MUST have the caller's role/permissions checked on the server - never rely on concealing controls in the client
- **CORS policy**: Cross-origin access MUST be granted only to origins named explicitly - never answer with `Access-Control-Allow-Origin: *` on authenticated endpoints
- **Token validation**: Each request MUST have its JWT or session token validated on the server (signature, expiration, audience, issuer)

**Verification**:
- Every controller/handler sits behind an authorization middleware or guard
- No endpoint hands back data for a resource ID before checking the caller's ownership or permission
- Admin/privileged routes carry explicit role checks on the server
- No wildcard origins appear in the CORS configuration of authenticated endpoints
- Token validation happens on every request, not merely at login

---

## Rule SEC-09: Security Hardening and Misconfiguration Prevention

**Rule**: All deployed components MUST adhere to a hardening baseline:
- **No default credentials**: Factory-set usernames/passwords MUST be changed or turned off prior to deployment
- **Minimal installation**: Strip out or disable unneeded features, frameworks, sample applications, and documentation endpoints
- **Error handling**: Responses to end users in production MUST NOT leak stack traces, internal paths, framework versions, or database details
- **Directory listing**: Web servers MUST have directory listing disabled
- **Cloud storage**: Public access to cloud object storage MUST be blocked, except where it is explicitly required and documented
- **Patch management**: Runtimes, frameworks, and OS images MUST run current, supported versions

**Verification**:
- Configuration files, environment variables, and IaC templates contain no default credentials
- Error responses in production are generic (no stack traces or internal details)
- Cloud object storage blocks public access, barring a documented exception
- No sample/demo applications or default pages ship in the deployment
- Framework and runtime versions are up to date and supported


---

## Rule SEC-10: Software Supply Chain Security

**Rule**: Every project MUST govern its software supply chain:
- **Dependency pinning**: All dependencies MUST be pinned to exact versions or covered by lock files
- **Vulnerability scanning**: A scanner for dependency vulnerabilities MUST be set up
- **No unused dependencies**: Delete packages that nothing actively uses
- **Trusted sources only**: Dependencies MUST come solely from official or verified private registries, keeping unvetted third-party sources out
- **SBOM**: A Software Bill of Materials MUST be produced by projects for production deployments
- **CI/CD integrity**: Build pipelines MUST pin their tool versions and use verified base images - production Dockerfiles and CI configurations get no `latest` tags

**Verification**:
- A lock file is present and under version control
- The CI/CD pipeline has a dependency vulnerability scanning step, or the build instructions describe one
- No unused or abandoned dependencies remain
- Production Dockerfiles and CI configurations do not use `latest` or unpinned image tags
- Dependencies originate from official or verified registries

---

## Rule SEC-11: Secure Design Principles

**Rule**: Application design MUST bake in security from the start:
- **Separation of concerns**: Logic that is critical to security (authentication, authorization, payment processing) MUST sit in dedicated modules - not be scattered across the codebase
- **Defense in depth**: Never let a single control stand as the sole defense - layer controls (validation + authorization + encryption)
- **Rate limiting**: Endpoints facing the public MUST apply rate limiting or throttling against abuse
- **Business logic abuse**: Design MUST anticipate misuse cases, beyond just happy-path scenarios

**Verification**:
- Logic critical to security is encapsulated in dedicated modules or services
- Public-facing APIs have rate limiting configured
- The design write-up walks through a minimum of one misuse/abuse scenario

---

## Rule SEC-12: Authentication and Credential Management

**Rule**: Applications with user authentication MUST implement all of the following:
- **Password policy**: Minimum of 8 characters, screened against breached password lists
- **Credential storage**: Passwords MUST get hashed by adaptive algorithms - never weak or non-adaptive hashing
- **Multi-factor authentication**: Administrative accounts MUST support MFA, and it SHOULD be available to every user
- **Session management**: Sessions MUST expire server-side, end at logout, and rely on secure/httpOnly/sameSite cookie attributes
- **Brute-force protection**: Login endpoints MUST respond to repeated failures with account lockout, progressive delays, or CAPTCHA
- **No hardcoded credentials**: Source code and IaC templates are to hold no passwords, API keys, or secrets - a secrets manager is the place for them

**Verification**:
- Password hashing relies on adaptive algorithms (not weak or non-adaptive hashing)
- Session cookies carry the `Secure`, `HttpOnly`, and `SameSite` attributes
- Login endpoints resist brute force (lockout, delay, or CAPTCHA)
- Neither source code nor configuration files contain hardcoded credentials
- Admin accounts can use MFA
- Sessions are invalidated on logout and expire after a defined period

---

## Rule SEC-13: Software and Data Integrity Verification

**Rule**: Systems MUST confirm that software and data have not been tampered with:
- **Deserialization safety**: Untrusted data MUST NOT undergo deserialization without validation - choose libraries built for safe deserialization, or allowlists of permitted types
- **Artifact integrity**: Dependencies, plugins, and updates that are downloaded MUST be verified using checksums or digital signatures
- **CI/CD pipeline security**: Build pipelines MUST limit the people allowed to edit pipeline definitions - keep the duties of code authors and deployment approvers separate
- **CDN and external resources**: Scripts or resources pulled from external CDNs MUST include Subresource Integrity (SRI) hashes
- **Data integrity**: Modifications to critical data MUST be auditable (who changed what, and when)

**Verification**:
- No unsafe deserialization of untrusted input occurs
- Scripts loaded from CDNs carry SRI integrity attributes
- Pipeline definitions are access-controlled and changes to them are auditable
- Changes to critical data are logged with the actor, timestamp, and before/after values

---

## Rule SEC-14: Alerting and Monitoring

**Rule**: Beyond the logging required by SEC-02 and SEC-03, systems MUST provide:
- **Security event alerting**: Alerting MUST cover the security events that matter most, namely repeated failed logins, attempts to escalate privileges, access coming from unusual locations, and failed authorization checks
- **Log integrity**: Storage for logs MUST be append-only or tamper-evident, and the application itself MUST NOT be able to remove or alter its audit logs
- **Log retention**: Logs MUST be kept long enough to satisfy the application's compliance requirements (default: 90 days minimum)
- **Monitoring dashboards**: Key operational and security metrics MUST have a monitoring dashboard or an alarm configuration

**Verification**:
- Alerts exist for authentication failures and authorization violations
- Log groups for the application have retention policies (at least 90 days)
- Application roles are not permitted to delete their own log groups/streams
- Events relevant to security (login failures, access denied, privilege changes) trigger alerts

---

## Rule SEC-15: Exception Handling and Fail-Safe Defaults

**Rule**: All applications MUST handle exceptional conditions in a safe manner:
- **Catch and handle**: Explicit error handling MUST surround each external call (database, API, file I/O), so that production sees no unhandled promise rejections or uncaught exceptions
- **Fail closed**: If something errors out, the system MUST refuse access or stop what it was doing - never fail open
- **Resource cleanup**: Error paths MUST free resources (connections, file handles, locks) - apply try/finally, using statements, or comparable constructs
- **User-facing errors**: What users read in error messages MUST stay generic, with no internal or system information
- **Global error handler**: A global/top-level error handler MUST exist in each application; it catches exceptions nobody handled, logs them (per SEC-03), and returns a safe response

**Verification**:
- Explicit error handling wraps each external call (DB, HTTP, file I/O), via try/catch, .catch(), or error callbacks
- The application entry point configures a global error handler
- Error paths do not skip authorization or validation checks (fail closed)
- Error paths release resources (connections closed, transactions rolled back)
- Running the application yields no unhandled promise rejection or uncaught exception warnings

---

## Enforcement Integration

Every AgentWorks stage is governed by these cross-cutting constraints. In each stage:
- Test the artifacts the stage produced against the verification criteria of every SEC rule
- Put a "Security Compliance" section into the stage completion summary, marking each rule compliant, non-compliant, or N/A
- Any non-compliant rule counts as a blocking security finding, handled as the Overview describes
- Cite the security rules in design documentation and test instructions

---

## Appendix: OWASP Reference Mapping

<!-- TODO: CRITICAL - Verify this whole OWASP mapping table. A "2025" edition might not exist, since 2021 is the newest published OWASP Top 10. Category IDs (A01-A10), their numbering, and their names must be checked against the real published standard before depending on this mapping. -->
This table, intended for human reviewers, maps SEC rules to OWASP Top 10 (2025) categories:

| SEC Rule | OWASP Category |
|---|---|
| SEC-08 | A01:2025 - Broken Access Control |
| SEC-09 | A02:2025 - Security Misconfiguration |
| SEC-10 | A03:2025 - Software Supply Chain Failures |
| SEC-11 | A06:2025 - Insecure Design |
| SEC-12 | A07:2025 - Authentication Failures |
| SEC-13 | A08:2025 - Software or Data Integrity Failures |
| SEC-14 | A09:2025 - Logging & Alerting Failures |
| SEC-15 | A10:2025 - Mishandling of Exceptional Conditions |
