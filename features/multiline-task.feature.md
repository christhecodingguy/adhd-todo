# Feature: Multiline task pasting

## Rules:
* Fill task fields in screen order, starting at the field where the user pastes, including mini-boss and main boss fields.
* Preserve blank lines as empty task fields; ignore a final line break.
* Reveal Level 2 when pasted tasks fill its fields.
* Warn before discarding lines that do not fit.
* Reset completion on fields replaced by pasted lines.

### Scenario: Pasting a multiline task
* Given tasks are empty
* When a user pastes a multiline value
* Then split the value across multiple task fields

### Scenario: Protecting tasks from being overwritten
* Given tasks are not empty
* When a user pastes a multiline value
* Then prompt to ensure they know some tasks may be lost

### Scenario: Do not overwrite
* Given the user has been prompted about tasks being lost
* When the user selects cancel
* Then do nothing

### Scenario: Okay to overwrite
* Given the user has been prompted about tasks being lost
* When the user selects ok
* Then fill multiple task lines as designed
