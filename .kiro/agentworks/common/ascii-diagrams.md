# ASCII Diagram Rules

## MANDATORY: Plain ASCII Only

**CRITICAL**: ALWAYS draw diagrams with plain ASCII characters, so they display the same everywhere.

### [OK] ALLOWED: `+` `-` `|` `^` `v` `<` `>` and letters and digits

### [NO] FORBIDDEN: Unicode box-drawing characters
- NO: `┌` `─` `│` `└` `┐` `┘` `├` `┤` `┬` `┴` `┼` `▼` `▲` `►` `◄`
- Why: fonts and platforms draw them unevenly

## AWS Architecture Diagrams

An AWS architecture diagram shows how a system is deployed on AWS: its accounts, regions, networks and AWS services. Before you draw one, check whether the workspace holds `.kiro/skills/awsketch/SKILL.md`:

- **If it exists**: draw the diagram with the awsketch skill, following that SKILL.md. Write the diagram's files under `diagrams/<slug>/` inside the folder of the document that needs the diagram, and in that document link to the generated `<slug>.html` instead of drawing the diagram in text
- **If it does not exist**: draw the diagram in plain ASCII by the rules in this file, and do not mention awsketch to the user
- **If awsketch cannot render it** (for example `uv` is not installed): draw the diagram in plain ASCII, and state in the completion message why the awsketch diagram is missing

Every other diagram (flows, components, sequences, other clouds, on-premise) follows the rest of this file, even when awsketch exists.

## Standard ASCII Diagram Patterns

### CRITICAL: Character Width Rule
**Each line of a box MUST contain EXACTLY the same number of characters, spaces included**

[OK] CORRECT (all lines = 67 chars):
```
+--------------------------------------------------------------+
|                     Service Name                             |
|  Summary line goes here                                      |
+--------------------------------------------------------------+
```

[NO] WRONG (uneven widths):
```
+--------------------------------------------------------------+
|                     Service Name                             |
|  Summary line goes here                              |
+--------------------------------------------------------------+
```

### Box Pattern
```
+----------------------------------------------------+
|                                                    |
|              Task Tracker Application              |
|                                                    |
|  Offers simple task tracking for people            |
|  using a browser-based interface                   |
|                                                    |
+----------------------------------------------------+
```

### Nested Boxes
```
+------------------------------------------------------+
|              App Host (Python Runtime)               |
|  +------------------------------------------------+  |
|  |  main.py (Monolithic Application)              |  |
|  |  +------------------------------------------+  |  |
|  |  |  Template Layer (View)                   |  |  |
|  |  |  - Render the form                       |  |  |
|  |  |  - Show the output                       |  |  |
|  |  +------------------------------------------+  |  |
|  +------------------------------------------------+  |
+------------------------------------------------------+
```

### Arrows and Connections
```
+----------+
|  Client  |
+----------+
     |
     | HTTP POST
     v
+----------+
|  Server  |
+----------+
```

### Horizontal Flow
```
+-------+     +-------+     +-------+
| Load  | --> | Parse | --> | Store |
+-------+     +-------+     +-------+
```

### Vertical Flow with Labels
```
User Action Sequence:
    |
    v
+----------+
|  Entry   |
+----------+
    |
    | checks
    v
+----------+
| Handle   |
+----------+
    |
    | yields
    v
+----------+
|  Result  |
+----------+
```

## Validation

Run through this list before you create any diagram:
- [ ] Plain ASCII only: `+` `-` `|` `^` `v` `<` `>`
- [ ] No Unicode box-drawing
- [ ] Spaces (not tabs) for alignment
- [ ] Corners drawn with `+`
- [ ] **EVERY box line has the same width** (count the characters, spaces included)
- [ ] Check: in a monospace font the corners line up vertically

## Alternative

When a diagram is complex, use Mermaid instead (see `output-checks.md`)

