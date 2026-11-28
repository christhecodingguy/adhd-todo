import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ToDoItem from './ToDoItem';

describe('ToDoItem checkbox', () => {
    const setCompleted = jest.fn();
    const props = {
        itemName: 'Task',
        setCompleted,
        setItemName: jest.fn(),
        testId: 'task',
        label: 'Task',
    };

    beforeEach(() => setCompleted.mockClear());

    test.each([
        [true, false],
        [true, true],
        [false, false],
        [false, true],
    ])('preserves native checkbox state when enabled=%s and completed=%s', (enabled, completed) => {
        render(<ToDoItem {...props} enabled={enabled} completed={completed} />);
        const checkbox = screen.getByRole('checkbox', { name: 'Task' });
        expect(checkbox.checked).toBe(completed);
        expect(checkbox.disabled).toBe(!enabled);
        userEvent.click(checkbox);
        if (enabled) {
            expect(setCompleted).toHaveBeenCalledWith(!completed);
        } else {
            expect(setCompleted).not.toHaveBeenCalled();
        }
    });
});
