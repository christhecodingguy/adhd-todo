# Feature: Enhanced progress bar

## Rules
* Progress bar must show progress once the boss field is filled and no fields are marked complete
* Progress bar must properly scale for any screen size without wrapping
* Progress bar must display progress when each task is marked complete
* Progress bar must reduce progress when a task is marked incomplete
* The progress bar must be n+1 units long where n is the number of tasks on the list

### Scenario
* Given the to do list is filled in
* When a task is marked complete
* Then the progress bar must be incremented by one task unit

### Scenario
* Given the to do list is filled in
* When a task is marked incomplete
* Then the progress bar must be decremented by one task unit

### Scenario
* Given the to do list is filled in
* When the last complete task is marked incomplete
* Then the progress bar must be decremented by only one task unit
* And the progress indicator must show an increment of completion 
