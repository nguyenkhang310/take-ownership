# Property Testing Rules

## Overview

The property testing (PROPTEST) rules below act as cross-cutting constraints across every AgentWorks phase in which they are relevant. Their purpose is to have code with identifiable properties exercised by property-based techniques, which add to conventional example-based tests without displacing them.

In a property-based test, an invariant is stated that must hold for all valid input, and a framework produces random inputs while hunting for counterexamples. Once a failure shows up, the framework reduces the offending input to the smallest case that still fails. This technique brings out edge cases and subtle bugs that example-based testing often misses.

**Enforcement**: In each stage where these rules are relevant, the model MUST verify compliance before the stage completion message reaches the user.

### Blocking PROPTEST Finding Behavior

When a **blocking PROPTEST finding** exists, the following applies:
1. The stage completion message MUST include the finding under a "PROPTEST Findings" section, naming the PROPTEST rule ID and describing the problem
2. The stage MUST NOT offer the "PROCEED TO NEXT STAGE" option until every blocking finding has been resolved
3. The model MUST present the "REVISE" option alone, with a plain explanation of what needs to change
4. The finding MUST be written to `agentworks-docs/audit.md` along with the PROPTEST rule ID, a description, and the stage context

Should a PROPTEST rule not concern the current project or unit (e.g., PROPTEST-06 when there are no stateful components), mark it **N/A** in the compliance summary - N/A does not count as a blocking finding.

### Default Enforcement

Rules in this document are **blocking** by default. Failing to meet a rule's verification criteria produces a blocking PROPTEST finding - handle it with the blocking finding behavior above.

### Partial Enforcement Mode

If the user chose **Partial** enforcement at the toggle step, enforce only PROPTEST-02, PROPTEST-03, PROPTEST-07, PROPTEST-08, and PROPTEST-09. Every remaining rule is advisory (non-blocking). Write the enforcement mode into `agentworks-docs/state.md` under `## Addon Configuration`.

### Verification Criteria Format

Verification items in this file are ordinary bullets describing compliance checks. While reviewing, rate each item as compliant or non-compliant.

---

## Rule PROPTEST-01: Property Identification During Design

**Rule**: In the Functional Design stage, every unit with business logic, data transformations, or algorithmic operations MUST be examined to find testable properties. The examination MUST conclude which of the property categories below apply:

| Category | Description | Example |
|---|---|---|
| Round-trip | Applying an operation and then its inverse returns the starting value | serialize → deserialize = identity |
| Invariant | A transformation leaves some measurable trait unchanged | sort preserves collection size and elements |
| Idempotence | Running an operation twice produces the same result as running it once | dedup(dedup(list)) = dedup(list) |
| Commutativity | Reordering operations leaves the result unchanged | add(a, b) = add(b, a) |
| Oracle | Results can be validated against a reference implementation or a simplified model | optimized algorithm vs brute-force |
| Induction | A property shown for small inputs carries over to bigger ones | recursive structures, divide-and-conquer |
| Easy verification | Computing the result is costly while checking it is cheap | a solver's maze path can simply be walked to confirm it |

Properties that are found MUST be recorded in the unit's functional design artifacts and passed on to implementation as PROPTEST test requirements.

**Verification**:
- Functional design artifacts contain a "Testable Properties" section listing the properties identified for each component
- Each identified property refers back to one of the categories above
- A component with no identifiable properties is explicitly labeled "No PROPTEST properties identified" and gives a brief rationale
- The implementation plan draft refers to the property list

---

## Rule PROPTEST-02: Round-Trip Properties

**Rule**: A property-based test that verifies the round-trip MUST exist for any operation having a logical inverse. Illustrative cases, not a complete list:
- Serialization / deserialization (JSON, XML, Protobuf, binary formats)
- Encoding / decoding (Base64, URL encoding, compression)
- Parsing / formatting (parsing dates, formatting numbers, rendering templates from structured input)
- Encryption / decryption (when the key is available)
- Database write / read (meaning the data transformation layer, not the I/O as such)
- Every pair of functions satisfying `f_inverse(f(x)) = x` for all valid `x`

The property-based test MUST draw random valid inputs from a domain-appropriate generator (see PROPTEST-07), then assert that the round-trip result equals the original input.

**Verification**:
- A round-trip property test covers each serialization/deserialization pair
- A round-trip property test covers each encoding/decoding pair
- A round-trip property test covers each parsing/formatting pair (or notes the reason information is lost in the transformation)
- Round-trip tests take their inputs from generators rather than hardcoded examples
- Lossy transformations (e.g., float formatting that drops precision) document how much deviation is acceptable and are tested within a tolerance

---

## Rule PROPTEST-03: Invariant Properties

**Rule**: Property-based tests MUST exist for functions with documented invariants, confirming that the invariants hold over generated inputs. Common invariants include:
- **Size preservation**: output and input collections are equal in size (e.g., map, sort)
- **Element preservation**: the output contains exactly the elements that went in, possibly reordered (e.g., sort, shuffle)
- **Ordering guarantees**: the output obeys an ordering rule (e.g., sort gives non-decreasing order)
- **Range constraints**: output values stay in a specified range (e.g., normalize gives values in [0, 1])
- **Type preservation**: the output type is the expected one whichever valid input arrives
- **Business rule invariants**: rules of the domain that must stay true constantly (e.g., "account balance never goes negative after a valid transaction", "discount never exceeds item price")

**Verification**:
- A property-based test backs every documented invariant
- Invariant tests generate a wide variety of inputs, including boundary values
- The business rule invariants named in functional design are covered by PROPTEST
- Invariant tests do not duplicate the exact assertions of example-based tests - they check the general rule rather than specific cases

---

## Rule PROPTEST-04: Idempotency Properties

**Rule**: A property-based test MUST prove idempotency for any operation that claims or demands it. The test MUST verify `f(f(x)) = f(x)` across all valid generated inputs. Scope:
- API endpoints that are documented as idempotent (PUT, DELETE)
- Functions normalizing or sanitizing data
- Operations that fill a cache
- Deduplication logic
- Configuration application (a repeat application should leave state unchanged)
- Message handling in systems with at-least-once delivery

**Verification**:
- Each operation documented as idempotent has a PROPTEST asserting `f(f(x)) = f(x)`
- Generators suited to the domain (not bare primitives) drive the idempotency tests
- For stateful operations, the test confirms observable state is equivalent after a single application and after repeated ones

---

## Rule PROPTEST-05: Oracle and Model-Based Testing

**Rule**: If a reference implementation, simplified model, or known-correct algorithm is on hand, property-based tests MUST check the system under test against that oracle. Scope:
- Optimized algorithms standing in for a known brute-force version
- Refactored code replacing legacy implementations
- Parallel/concurrent implementations checked against sequential ones
- Hand-rolled implementations of familiar algorithms (sorting, searching, graph traversal)
- New query engines checked against a reference database

The property-based test MUST produce random valid inputs and assert that the oracle and the system under test give equivalent results on every one of them.

**Verification**:
- An oracle PROPTEST exists wherever a reference implementation is available (or trivial to write)
- Oracle tests generate diverse inputs: normal, boundary, and adversarial
- Equivalence has a precise definition (exact equality, structural equality, or a documented tolerance)
- If there is no oracle, the rule is marked N/A together with a rationale

---

## Rule PROPTEST-06: Stateful Property Testing

**Rule**: A component that manages mutable state MUST be assessed for stateful property testing. Stateful PROPTEST runs randomly generated command (operation) sequences against the system, verifying the invariants at every step. Scope:
- In-memory caches and data stores
- State machines and workflow engines
- Queue and buffer implementations
- Session management systems
- Shopping carts, order pipelines, and comparable stateful business objects
- Any component whose results depend on prior operations

Stateful PROPTEST MUST:
- Build a simplified model (reference state) reflecting the behavior of the system under test
- Produce randomly ordered sequences of valid commands (add, remove, update, query, etc.)
- Run each command through the real system and through the model
- After every command, assert that system and model agree on observable state or query results
- Cover sequences of varying length, the empty sequence among them

**Verification**:
- Each stateful component named in functional design has stateful PROPTEST, or a recorded reason why it does not apply
- A simplified model exists for comparison
- Command generators emit valid operation sequences using realistic parameter distributions
- Invariant checks follow every command of the sequence, not just the last one
- If no stateful components exist, the rule is marked N/A

---

## Rule PROPTEST-07: Generator Quality

**Rule**: Domain-specific generators that emit realistic, structured inputs MUST drive property-based tests - bare primitive types are not enough. Weak generators (e.g., arbitrary strings for email fields, unbounded integers for age fields) produce cases with no meaning and let real bugs slip through.

Generator requirements:
- **Domain types**: Objects of the domain (e.g., User, Order, Transaction) MUST get custom generators obeying the business constraints (valid email format, positive amounts, valid date ranges)
- **Constrained primitives**: Wherever the domain requires it, numeric generators MUST stay within realistic ranges
- **Structured data**: Where inputs are complex (nested objects, lists of domain objects), generators MUST output data whose structure is valid
- **Edge case inclusion**: Alongside typical values, generators SHOULD emit boundary ones too (empty collections, zero, maximum values, Unicode strings)
- **Reusability**: Domain generators SHOULD live as shared test utilities, not be duplicated per test file

**Verification**:
- No PROPTEST leans exclusively on raw primitive generators (e.g., `st.integers()` alone) for parameters of a domain type
- Custom generators are available for the domain objects that PROPTEST uses
- Generated values follow the documented business constraints (e.g., positive amounts, valid formats)
- Where several tests use the same domain types, their generator definitions sit in one shared, reusable place

---

## Rule PROPTEST-08: Shrinking and Reproducibility

**Rule**: Every property-based test MUST allow for shrinking and for deterministic reproduction.

- **Shrinking**: When a property fails, the PROPTEST framework MUST shrink the failing input on its own, down to the smallest case that still fails. Tests MUST NOT switch off or work around the framework's shrinking unless a technical reason is documented (e.g., shrinking cannot cope with external service calls in integration tests).
- **Reproducibility**: Each PROPTEST run MUST be replayable from a seed value, and that seed MUST be written to the log when a run fails, so the identical failing scenario can be rerun. CI configurations MUST either pin the seed to get deterministic runs or record the random seed for every run, which lets failures be reproduced afterwards.
- **CI integration**: PROPTEST MUST run in the project's CI pipeline. A flaky PROPTEST failure (a test that passes on retry with no code change) MUST be investigated rather than suppressed.

**Verification**:
- Shrinking is enabled in the PROPTEST framework (not overridden or disabled)
- When a test fails, its output shows the seed value together with the shrunk minimal failing input
- CI configuration either logs the seed for each PROPTEST run or fixes it
- Every PROPTEST runs in CI unless a justification is documented
- Flaky PROPTEST failures are tracked and investigated, not quietly retried

---

## Rule PROPTEST-09: Framework Selection

**Rule**: For its main language(s), the project MUST pick and set up a suitable property-based testing framework. That framework MUST provide:
- Custom generators / strategies for domain types
- Automatic shrinking of failing cases
- Seed-based reproducibility
- Compatibility with the test runner the project already uses

Recommended frameworks per language (non-exhaustive):

| Language | Framework | Notes |
|---|---|---|
| Python | Hypothesis | Mature, excellent shrinking, Django integration |
| JavaScript / TypeScript | fast-check | Plugs into Jest, Vitest, and Mocha |
| Java | jqwik | Works with JUnit 5, can test stateful code |
| Kotlin | Kotest Property Testing | Kotest framework integration |
| Scala | ScalaCheck | SBT integration, widely adopted |
| Rust | proptest | Macro-based, good shrinking |
| Go | rapid | Lightweight, idiomatic Go |
| Haskell | QuickCheck | The original PROPTEST framework |
| C# / .NET | FsCheck | Works with xUnit, NUnit |
| Erlang / Elixir | PropEr / StreamData | Understands OTP, supports stateful testing |

The chosen framework MUST be written into the tech stack decisions and listed as a project dependency.

**Verification**:
- A PROPTEST framework is picked and noted in the tech stack decisions
- The project dependencies (package.json, pom.xml, requirements.txt, etc.) list the framework
- The framework offers custom generators, shrinking, and reproducibility through seeds
- In a multi-language project, each language with code to which PROPTEST applies has a framework selected

---

## Rule PROPTEST-10: Complementary Testing Strategy

**Rule**: Property-based tests MUST work alongside example-based tests instead of replacing them. The two styles serve different purposes:

- **Example-based tests**: Fix concrete known scenarios, regression cases, and edge cases that matter to the business, each with a stated expected value. Think of them as runnable documentation of specific behavior.
- **Property-based tests**: Check general invariants over a large input space. They surface edge cases nobody anticipated and show that each property holds universally.

Requirements:
- Critical business scenarios taken from user stories or requirements MUST be covered by explicit example-based tests, even if a PROPTEST covers the very same property
- PROPTEST MUST NOT be the one and only test of a business-critical path - key scenarios need at least one example-based test that must fix the expected behavior
- If a PROPTEST turns up a failing case, its shrunk minimal example SHOULD become a lasting example-based regression test
- Documentation of tests MUST show clearly which ones are example-based and which are property-based, using separate test files, test classes, or distinctly named functions

**Verification**:
- Both kinds of test, example-based and property-based, cover every business-critical path
- No critical feature depends on PROPTEST as its only test coverage
- Test files or test classes keep PROPTEST and example-based tests apart or label them unmistakably
- Regression tests derived from failures found by PROPTEST remain as permanent example-based tests

---

## Enforcement Integration

The AgentWorks stages below are governed by these cross-cutting constraints:

| Stage | Applicable Rules | Enforcement |
|---|---|---|
| Functional Design | PROPTEST-01 | Property identification must appear in the design artifacts |
| Non-Functional Requirements | PROPTEST-09 | Framework selection must be part of the tech stack decisions |
| Implementation (Planning) | PROPTEST-01 through PROPTEST-10 | The implementation plan must contain PROPTEST test steps for the identified properties |
| Implementation (Generation) | PROPTEST-02 through PROPTEST-08, PROPTEST-10 | Generated tests must include PROPTEST next to example-based tests |
| Build and Verify | PROPTEST-08 | Instructions for running tests must cover PROPTEST, including seed logging and CI integration |

In every applicable stage:
- Test the artifacts the stage produced against the verification criteria of each PROPTEST rule
- Put a "PROPTEST Compliance" section into the stage completion summary, marking each rule compliant, non-compliant, or N/A
- A non-compliant rule is a blocking PROPTEST finding - follow the blocking finding behavior from the Overview
- Cite the PROPTEST rules in design documentation and test instructions

---

## Appendix: Property Category Quick Reference

A lookup for developers and AI models who pick out properties during Functional Design (PROPTEST-01):

| Pattern Name | Formal Term | Test Shape | When to Use |
|---|---|---|---|
| There and back again | Invertible function | `f_inv(f(x)) == x` | Converting data out and back in: serialization, encoding, parsing |
| Some things never change | Invariant | `measure(f(x)) == measure(x)` | Sort, map, filter, and other transforms |
| The more things change, the more they stay the same | Idempotence | `f(f(x)) == f(x)` | Normalization, deduplication, cache population |
| Different paths, same destination | Commutativity | `f(g(x)) == g(f(x))` | Arithmetic, set operations, transforms unrelated to one another |
| Solve a smaller problem first | Structural induction | Property on `x` implies property on `x + element` | Recursive data such as lists and trees |
| Hard to prove, easy to verify | Verification | `verify(solve(x)) == true` | Solvers, optimizers, and search routines |
| The test oracle | Reference comparison | `f(x) == oracle(x)` | Fast version against brute-force version, new code against legacy |

Source: the property category taxonomy above is adapted from Scott Wlaschin's "Choosing properties for property-based testing" ([fsharpforfunandprofit.com](https://fsharpforfunandprofit.com/posts/property-based-testing-2/)).
