# One-Shot ToDo

To do:
- [x] create base checklist
- [x] style base checklist
- [x] store state in localstorage (so you can leave and come back)
    - [x] Get localstorage working transparently
    - [x] test localstorage hook (if feasible?)
- [x] create and style progress bar
    - [x] test creation of progress points
    - [x] test completion state (if we can?)
- [x] add clear/reset button/behavior
- [ ] Rewards list for mini bosses and big boss completion

The progress bar has one unit for each non-empty task, plus one starter unit.
The starter unit is earned when the main boss field is filled in; each completed
task earns one additional unit. Clearing a task name removes its unit.

Use the character type mood check to display a character matching your mood.
The selection is saved in local storage and does not affect the to-do list.

Select About for an overview of the app. Close the popup using its Close button,
Escape, or by clicking outside it.

Run `npm run lint` to check the JavaScript source and tests with ESLint.