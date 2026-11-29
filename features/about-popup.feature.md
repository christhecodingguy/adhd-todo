# Feature: About popup

## Rules:
* must have a button to display the about popup
* popup must have a close button

### Scenario: show popup
* Given the popup is not displayed
* When user clicks the about button
* Then popup should display with text about the application

### Scenario: hide popup with close button
* Given the popup is displayed
* When the user clicks the close button
* Then the popup should close, making the app interactable

### Scenario: hide popup clicking outside of div
* Given the popup is displayed
* When the user clicks outside the popup div
* Then the popup should close, making the app interactable

### Scenario: hide popup by pressing escape
* Given the popup is displayed
* When the user presses the escape key
* Then the popup should close, making the app interactable

