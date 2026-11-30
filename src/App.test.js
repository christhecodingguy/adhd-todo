import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import { getInitialToDoItemsList } from './shared/toDoItemsList';

beforeEach(() => localStorage.clear());
afterEach(() => {
    localStorage.clear();
    jest.restoreAllMocks();
});

function saveTasks(tasks) {
    localStorage.setItem('toDoItems', JSON.stringify(tasks));
}

function openFocusMode() {
    const dialog = screen.getByTestId('one-at-a-time-dialog');
    dialog.showModal = jest.fn(() => dialog.setAttribute('open', ''));
    dialog.close = jest.fn(() => {
        dialog.removeAttribute('open');
        fireEvent(dialog, new Event('close'));
    });
    fireEvent.click(screen.getByRole('button', { name: 'Focus' }));
    return dialog;
}

test('places the task breakdown button immediately before Reset List', () => {
    render(<App />);

    const resetButton = screen.getByRole('button', { name: 'Reset List' });
    const breakdownButton = screen.getByRole('button', { name: 'Help Break Down a Task' });
    const buttons = screen.getAllByRole('button');
    expect(buttons.indexOf(breakdownButton) + 1).toBe(buttons.indexOf(resetButton));
});

test('updating the form changes progress and preserves the starter unit', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'One-Shot ToDo', level: 1 })).toBeInTheDocument();
    const progress = screen.getByRole('progressbar', { name: 'Progress' });
    fireEvent.change(screen.getByTestId('level1item1-input'), { target: { value: 'Task' } });
    fireEvent.change(screen.getByTestId('toDoBoss-input'), { target: { value: 'Boss' } });
    expect(progress).toHaveAttribute('aria-valuenow', '1');
    expect(progress).toHaveAttribute('aria-valuemax', '3');

    fireEvent.click(screen.getByTestId('level1item1-checkbox'));
    expect(progress).toHaveAttribute('aria-valuenow', '2');

    fireEvent.click(screen.getByTestId('level1item1-checkbox'));
    expect(progress).toHaveAttribute('aria-valuenow', '1');
    const points = within(progress).getAllByTestId('progress-point');
    expect(points[0]).toHaveClass('completed');
    points.slice(1).forEach(point => expect(point).not.toHaveClass('completed'));
});

test('resets invalid saved tasks and dirty state', () => {
    const invalidItems = getInitialToDoItemsList();
    invalidItems[0].item1.itemName = 'Invalid saved task';
    invalidItems[0].item1.itemType = 'invalid';
    localStorage.setItem('toDoItems', JSON.stringify(invalidItems));
    localStorage.setItem('formDirtyState', JSON.stringify({ isDirty: true }));

    render(<App />);

    expect(screen.getByTestId('level1item1-input')).toHaveValue('');
    expect(JSON.parse(localStorage.getItem('formDirtyState'))).toEqual({ isDirty: false });
    expect(JSON.parse(localStorage.getItem('toDoItems'))).toHaveLength(3);
});

test('resetting the list clears the selected character type', async () => {
    localStorage.setItem('characterType', JSON.stringify({ characterType: 'Wizard' }));
    jest.spyOn(window, 'confirm').mockReturnValue(true);

    render(<App />);

    expect(screen.getByRole('button', { name: 'Wizard' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset List' }));

    expect(await screen.findByRole('button', { name: 'select character type' })).toBeInTheDocument();
    expect(localStorage.getItem('characterType')).toBe(JSON.stringify({ characterType: '' }));
});

test('focus mode opens with the first incomplete task and advances on completion', () => {
    const tasks = getInitialToDoItemsList();
    tasks[0].item1.itemName = 'First task';
    tasks[0].item2.itemName = 'Second task';
    saveTasks(tasks);

    render(<App />);
    const dialog = openFocusMode();

    expect(dialog.showModal).toHaveBeenCalledTimes(1);
    expect(screen.getByText('First task')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Complete task: First task' }));

    expect(screen.getByText('Second task')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('toDoItems'))[0].item1.completed).toBe(true);
});

test('exiting focus mode preserves completed tasks in the list', () => {
    const tasks = getInitialToDoItemsList();
    tasks[0].item1.itemName = 'First task';
    tasks[0].item2.itemName = 'Second task';
    saveTasks(tasks);

    render(<App />);
    const dialog = openFocusMode();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Complete task: First task' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Exit' }));

    expect(dialog).not.toHaveAttribute('open');
    expect(screen.getByTestId('level1item1-checkbox')).toBeChecked();
    expect(screen.getByTestId('level1item2-checkbox')).not.toBeChecked();
});

test('completing the final task exits focus mode', async () => {
    const tasks = getInitialToDoItemsList();
    tasks[0].item1.itemName = 'Only task';
    saveTasks(tasks);

    render(<App />);
    const dialog = openFocusMode();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Complete task: Only task' }));

    expect(await screen.findByRole('button', { name: 'Focus' })).toBeDisabled();
    expect(dialog).not.toHaveAttribute('open');
    expect(screen.getByTestId('level1item1-checkbox')).toBeChecked();
});

test('focus button is disabled when all named tasks are complete', () => {
    const tasks = getInitialToDoItemsList();
    tasks[0].item1.itemName = 'Completed task';
    tasks[0].item1.completed = true;
    saveTasks(tasks);

    render(<App />);

    expect(screen.getByRole('button', { name: 'Focus' })).toBeDisabled();
});
