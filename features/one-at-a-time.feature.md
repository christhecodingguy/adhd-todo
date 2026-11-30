# Feature: Focus mode

## Rules:
* All checkboxes should use the sword theme like the rest of the application
* Focus button should be at the top right
* The Focus button should say "Focus"
* Focus modal should contain a button labeled "Exit"

### Scenario: start focus mode
* Given the user is in standard mode
* When they click "Focus"
* Then a modal pops up with the first incomplete task on the list displayed
* And there is a checkbox next to the item

### Scenario: completing a task in focus mode
* Given the user is in focus mode
* And there is an incomplete task
* When the user checks the checkbox
* Then the task is marked complete
* And the next incomplete task is displayed

### Scenario: Exiting focus mode
* Given a user is in focus mode
* When the user clicks the button labeled "Exit"
* Then the app should exit one at a time mode
* And all completed items should display as complete in the list

### Scenario: No more tasks to complete
* Given the final task is displayed for the user
* When the user completes the final task
* Then the task is completed
* And the app exits focus mode
* And all completed items should display as complete in the list

### Scenario: All tasks are complete
* Given all tasks are complete
* Then the Focus button should be disabled