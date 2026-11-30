import { fireEvent, render, screen, within } from '@testing-library/react';
import TaskBreakdown from '.';

function openTaskBreakdown() {
    const dialog = screen.getByRole('dialog', { hidden: true });
    dialog.showModal = jest.fn(() => dialog.setAttribute('open', ''));
    dialog.close = jest.fn(() => {
        dialog.removeAttribute('open');
        fireEvent(dialog, new Event('close'));
    });
    fireEvent.click(screen.getByRole('button', { name: 'Help Break Down a Task' }));
    return dialog;
}

test('opens a dialog with task input, Go, and Close controls', () => {
    render(<TaskBreakdown />);

    const dialog = openTaskBreakdown();

    expect(dialog.showModal).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('dialog', { name: 'Task Breakdown' })).toBeVisible();
    expect(within(dialog).getByRole('textbox', { name: /What task do you want to break down\?/ })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Go' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Close' })).toBeInTheDocument();
});

test('close button dismisses the dialog and restores focus', () => {
    render(<TaskBreakdown />);
    const dialog = openTaskBreakdown();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));

    expect(dialog).not.toHaveAttribute('open');
    expect(screen.getByRole('button', { name: 'Help Break Down a Task' })).toHaveFocus();
});

test('clicking outside the dialog closes it', () => {
    render(<TaskBreakdown />);
    const dialog = openTaskBreakdown();
    dialog.getBoundingClientRect = () => ({ left: 100, right: 300, top: 100, bottom: 300 });

    fireEvent.click(dialog, { clientX: 50, clientY: 50 });

    expect(dialog).not.toHaveAttribute('open');
});

test('Escape closes the dialog', () => {
    render(<TaskBreakdown />);
    const dialog = openTaskBreakdown();

    fireEvent.keyDown(dialog, { key: 'Escape' });

    expect(dialog).not.toHaveAttribute('open');
});

test('Go opens ChatGPT with the task breakdown prompt', () => {
    const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
    render(<TaskBreakdown />);
    const dialog = openTaskBreakdown();
    const task = 'Prepare a presentation';

    fireEvent.change(within(dialog).getByRole('textbox'), { target: { value: task } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Go' }));

    const prompt = `I need help breaking down a task into smaller tasks. Ask me questions about the following task to help me. task: ${task}`;
    expect(openSpy).toHaveBeenCalledWith(
        `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`,
        '_blank',
        'noopener,noreferrer'
    );
});
