# Feature: Task breakdown

## Rules:
* The modal must contain a close button
* The modal must contain a text entry field
* The modal must contain a go button
* The screen must contain a full-width Help Break Down a Task button immediately above the Reset List button

### Scenario: Open Task Breakdown
* Given the task breakdown modal is not open
* When the user clicks the Help Break Down a Task button
* Then the task breakdown modal opens

### Scenario: Close Task Breakdown
* Given the task breakdown modal is open
* When the user clicks the close button
* The the task breakdown modal closes

### Scenario: Close Task Breakdown
* Given the task breakdown modal is open
* When the user clicks outside of the modal
* The the task breakdown modal closes

### Scenario: Close Task Breakdown
* Given the task breakdown modal is open
* When the user presses the escape key
* The the task breakdown modal closes

### Scenario: Open ChatGPT
* Given the task breakdown modal is open
* When the user fills in a description of their task
* And the user clicks "go"
* Then open ChatGPT with the following prompt:

#### Prompt:

I need help breaking down a task into smaller tasks. Ask me questions about the following task to help me. task: {user task description}