import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import { getInitialToDoItemsList } from './shared/toDoItemsList';

test('updating the form changes progress and preserves the starter unit', () => {
    localStorage.clear();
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
    localStorage.clear();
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
    localStorage.clear();
});

test('resetting the list clears the selected character type', async () => {
    localStorage.setItem('characterType', JSON.stringify({ characterType: 'Wizard' }));
    jest.spyOn(window, 'confirm').mockReturnValue(true);

    render(<App />);

    expect(screen.getByRole('button', { name: 'Wizard' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset List' }));

    expect(await screen.findByRole('button', { name: 'select character type' })).toBeInTheDocument();
    expect(localStorage.getItem('characterType')).toBe(JSON.stringify({ characterType: '' }));
    window.confirm.mockRestore();
    localStorage.clear();
});
