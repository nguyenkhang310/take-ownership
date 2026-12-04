# Output Check Rules

## MANDATORY: Check Output Before Any File Is Created

**CRITICAL**: All generated content MUST be checked before it is written to a file, so that it never causes parsing errors.

## ASCII Diagram Rules

**CRITICAL**: Before you create ANY file that contains ASCII diagrams:

1. **LOAD** `common/ascii-diagrams.md`
2. **CHECK** every diagram:
   - Count the characters on each line (every line MUST have the same width)
   - Use ONLY: `+` `-` `|` `^` `v` `<` `>` and spaces
   - NO Unicode box-drawing characters
   - Spaces only (NO tabs)
3. **VERIFY** the alignment by confirming that box corners sit in the same column

**Patterns and the checklist are in `common/ascii-diagrams.md`.**

## Mermaid Diagram Checks

### Required Check Steps
1. **Syntax Check**: Confirm the Mermaid syntax is valid before the file is created
2. **Character Escaping**: Make sure special characters are escaped correctly
3. **Fallback Content**: Supply a plain-text alternative in case the Mermaid check fails

### Mermaid Check Rules
```markdown
## BEFORE you create any file containing Mermaid diagrams:

1. Look for illegal characters in node IDs (letters, digits and underscore only)
2. Escape special characters in labels: " → \" and ' → \'
3. Confirm the flowchart syntax is sound: every node connection must be valid
4. Run a simple parse check on the diagram

## FALLBACK: If the Mermaid check fails, write a text-based version of the workflow
```

### Implementation Pattern
```markdown
## Workflow Visualization

### Mermaid Diagram (if syntax valid)
```mermaid
[validated diagram content]
```

### Text Alternative (always include)
```
Phase 1: DEFINE
- Stage 1: Workspace Scan (COMPLETED)
- Stage 2: Requirements Analysis (COMPLETED)
[continue with text representation]
```

## General Output Checks

### Pre-Creation Checklist
- [ ] Check embedded code blocks (Mermaid, JSON, YAML)
- [ ] Check that special characters are escaped
- [ ] Confirm the markdown syntax is correct
- [ ] Test that the content parses cleanly
- [ ] Add fallback content for complex elements

### Error Prevention Rules
1. **Always check before any tool or command writes a file**: Never write content that has not been checked
2. **Escape special characters**: especially inside diagrams and code blocks
3. **Offer alternatives**: add text versions of visual content
4. **Test syntax**: check complex content structures

## Check Failure Handling

### When a Check Fails
1. **Log the error**: note what did not pass the check
2. **Use fallback content**: switch to the text-based alternative
3. **Continue the workflow**: Do not block on output check failures
4. **Inform the user**: say that simplified content was used because of parsing limits
