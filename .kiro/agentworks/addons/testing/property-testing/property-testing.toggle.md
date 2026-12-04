# Property Testing - Toggle

**Addon**: Property Testing

## Toggle Prompt

When this addon is loaded, the question below is added automatically to the clarifying questions of Requirements Analysis:

```markdown
## Question: Property Testing Addon
Should property testing (PROPTEST) rules be enforced for this project?

A) Yes - enforce all PROPTEST rules as blocking constraints (advised for projects with business logic, data transformations, serialization, or stateful components)

B) Partial - enforce PROPTEST rules only for pure functions and serialization round-trips (fits projects with limited algorithmic complexity)

C) No - skip all PROPTEST rules (fits simple CRUD applications, UI-only projects, or thin integration layers with no significant business logic)

X) Other (please describe after [Response]: tag below)

[Response]: 
```
