import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import About from '.';

function openAbout() {
    const dialog = screen.getByRole('dialog', { hidden: true });
    dialog.showModal = jest.fn(() => dialog.setAttribute('open', ''));
    dialog.close = jest.fn(() => {
        dialog.removeAttribute('open');
        fireEvent(dialog, new Event('close'));
    });
    userEvent.click(screen.getByRole('button', { name: 'About' }));
    return dialog;
}

test('opens a dialog containing information about the application', () => {
    render(<About />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const dialog = openAbout();
    expect(dialog.showModal).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('dialog', { name: 'About One-Shot ToDo' })).toBeVisible();
    expect(within(dialog).getByText(/task planner designed for people with ADHD/i)).toBeInTheDocument();
});

test('close button dismisses the dialog and restores focus', () => {
    render(<About />);
    const dialog = openAbout();
    userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));

    expect(dialog).not.toHaveAttribute('open');
    expect(screen.getByRole('button', { name: 'About' })).toHaveFocus();
});

test('clicking the backdrop closes the dialog but clicking its content does not', () => {
    render(<About />);
    const dialog = openAbout();
    dialog.getBoundingClientRect = () => ({ left: 100, right: 300, top: 100, bottom: 300 });

    fireEvent.click(dialog, { clientX: 150, clientY: 150 });
    expect(dialog).toHaveAttribute('open');
    fireEvent.click(within(dialog).getByText(/task planner designed for people with ADHD/i));
    expect(dialog).toHaveAttribute('open');
    fireEvent.click(dialog, { clientX: 50, clientY: 50 });
    expect(dialog).not.toHaveAttribute('open');
    expect(screen.getByRole('button', { name: 'About' })).toHaveFocus();
});

test('Escape dismisses the dialog and restores focus', () => {
    render(<About />);
    const dialog = openAbout();
    fireEvent.keyDown(dialog, { key: 'Escape' });

    expect(dialog).not.toHaveAttribute('open');
    expect(screen.getByRole('button', { name: 'About' })).toHaveFocus();
});
