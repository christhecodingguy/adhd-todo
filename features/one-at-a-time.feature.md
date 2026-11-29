# Feature: One at a time mode

## Rules:
* All checkboxes should use the sword theme like the rest of the application
* One at a time button should be at the top right
* The one at a time button should say "One at a Time"
* One at a time modal should contain a button labeled "Exit"

### Scenario: start one at a time mode
* Given the user is in standard mode
* When they click "one at a time"
* Then a modal pops up with the first incomplete task on the list displayed
* And there is a checkbox next to the item

### Scenario: completing a task in one at a time mode
* Given the user is in one at a time mode
* And there is an incomplete task
* When the user checks the checkbox
* Then the task is marked complete
* And the next incomplete task is displayed

### Scenario: Exiting one at a time mode
* Given a user is in one at a time mode
* When the user clicks the button labeled "Exit"
* Then the app should exit one at a time mode
* And all completed items should display as complete in the list

### Scenario: No more tasks to complete
* Given the final task is displayed for the user
* When the user completes the final task
* Then the task is completed
* And the app exits one at a time mode
* And all completed items should display as complete in the list

### Scenario: All tasks are complete
* Given all tasks are complete
* Then the one at a time mode button should be disabled