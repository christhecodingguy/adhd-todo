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

function pasteTask(testId, text) {
    return fireEvent.paste(screen.getByTestId(`${testId}-input`), {
        clipboardData: { getData: () => text },
    });
}

test('pasting multiple lines fills task slots in order and reveals level 2', () => {
    const confirm = jest.spyOn(window, 'confirm');
    render(<App />);

    expect(pasteTask('level1item1', 'One\r\nTwo\r\nThree\r\nFour\r\nFive\r\nSix\r\nSeven\r\n')).toBe(false);

    ['level1item1', 'level1item2', 'level1MiniBoss', 'level2item1', 'level2item2', 'level2MiniBoss', 'toDoBoss']
        .forEach((id, index) => {
            expect(screen.getByTestId(`${id}-input`)).toHaveValue(['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'][index]);
        });
    expect(screen.getByTestId('level2item1-input')).toBeVisible();
    expect(JSON.parse(localStorage.getItem('toDoItems'))[2].boss.itemName).toBe('Seven');
    expect(confirm).not.toHaveBeenCalled();
});

test('level 2 remains visible when an empty line leaves the first mini boss blank', () => {
    render(<App />);

    pasteTask('level1item1', 'One\nTwo\n\nFour');

    expect(screen.getByTestId('level1MiniBoss-input')).toHaveValue('');
    expect(screen.getByTestId('level2item1-input')).toHaveValue('Four');
    expect(screen.getByTestId('level2item1-input')).toBeVisible();
});

test('canceling an overwrite leaves all tasks and completion states unchanged', async () => {
    const tasks = getInitialToDoItemsList();
    tasks[0].item2.itemName = 'Existing';
    tasks[0].item2.completed = true;
    saveTasks(tasks);
    jest.spyOn(window, 'confirm').mockReturnValue(false);
    render(<App />);

    pasteTask('level1item1', 'New one\nNew two');

    expect(window.confirm).toHaveBeenCalledWith(expect.stringMatching(/overwritten/i));
    expect(screen.getByTestId('level1item1-input')).toHaveValue('');
    expect(screen.getByTestId('level1item2-input')).toHaveValue('Existing');
    expect(screen.getByTestId('level1item2-checkbox')).toBeChecked();
    expect(JSON.parse(localStorage.getItem('toDoItems'))).toEqual(tasks);
});

test('confirmed paste starts at the selected field and resets replaced completion', async () => {
    const tasks = getInitialToDoItemsList();
    tasks[0].item1.itemName = 'Keep';
    tasks[0].item2.itemName = 'Replace';
    tasks[0].item2.completed = true;
    saveTasks(tasks);
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    render(<App />);

    pasteTask('level1item2', 'Second\nMini boss\nLevel two');

    expect(await screen.findByDisplayValue('Level two')).toBeVisible();
    expect(screen.getByTestId('level1item1-input')).toHaveValue('Keep');
    expect(screen.getByTestId('level1item2-input')).toHaveValue('Second');
    expect(screen.getByTestId('level1item2-checkbox')).not.toBeChecked();
    expect(screen.getByTestId('level1MiniBoss-input')).toHaveValue('Mini boss');
});

test('warns about extra lines and discards them only after confirmation', async () => {
    jest.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    render(<App />);

    pasteTask('toDoBoss', 'Boss\nExtra');
    expect(window.confirm).toHaveBeenCalledWith(expect.stringMatching(/will not fit/i));
    expect(screen.getByTestId('toDoBoss-input')).toHaveValue('');

    pasteTask('toDoBoss', 'Boss\nExtra');
    expect(await screen.findByDisplayValue('Boss')).toBeInTheDocument();
});

test('single-line paste retains the browser default behavior', () => {
    const confirm = jest.spyOn(window, 'confirm');
    render(<App />);

    expect(pasteTask('level1item1', 'One line')).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
});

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
