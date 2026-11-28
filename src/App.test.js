import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

test('updating the form changes progress and preserves the starter unit', () => {
    localStorage.clear();
    render(<App />);

    const progress = screen.getByRole('progressbar', { name: 'Progress' });
    fireEvent.change(screen.getByTestId('level1item1-input'), { target: { value: 'Task' } });
    fireEvent.change(screen.getByTestId('toDoBoss-input'), { target: { value: 'Boss' } });
    expect(progress).toHaveAttribute('aria-valuenow', '1');
    expect(progress).toHaveAttribute('aria-valuemax', '3');

    fireEvent.click(screen.getByTestId('level1item1-checkbox'));
    expect(progress).toHaveAttribute('aria-valuenow', '2');

    fireEvent.click(screen.getByTestId('level1item1-checkbox'));
    expect(progress).toHaveAttribute('aria-valuenow', '1');
    expect(progress.querySelectorAll('.progress-point.completed')).toHaveLength(1);
    localStorage.clear();
});
