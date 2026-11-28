import { render, screen, within } from '@testing-library/react';
import ProgressBar from '.';
import { ITEM_TYPES } from '../../const';

const item = (itemName, itemType, completed = false) => ({ itemName, itemType, completed });

describe('ProgressBar', () => {
    test('starts with one incomplete starter unit', () => {
        render(<ProgressBar toDoItems={[]} />);

        const progress = screen.getByRole('progressbar', { name: 'Progress' });
        expect(progress).toHaveAttribute('aria-valuenow', '0');
        expect(progress).toHaveAttribute('aria-valuemax', '1');
        expect(within(progress).getAllByTestId('progress-point')).toHaveLength(1);
        expect(within(progress).getByTestId('progress-point')).not.toHaveClass('completed');
    });

    test('awards the starter unit when the boss is named, even without other tasks', () => {
        const { rerender } = render(<ProgressBar toDoItems={[{
            boss: item('  ', ITEM_TYPES.BOSS),
        }]} />);

        expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
        rerender(<ProgressBar toDoItems={[{ boss: item('Boss', ITEM_TYPES.BOSS) }]} />);

        const progress = screen.getByRole('progressbar');
        expect(progress).toHaveAttribute('aria-valuenow', '1');
        expect(progress).toHaveAttribute('aria-valuemax', '2');
        expect(within(screen.getByTestId('progress-bar')).getByText('1 of 2 units complete')).toBeInTheDocument();
    });

    test('counts each named task once regardless of type or duplicate names', () => {
        const toDoItems = [{
            first: item('Same name', ITEM_TYPES.ITEM, true),
            second: item('Same name', ITEM_TYPES.ITEM),
            miniBoss: item('Mini boss', ITEM_TYPES.MINI_BOSS, true),
            empty: item(' ', ITEM_TYPES.ITEM, true),
        }, { boss: item('Boss', ITEM_TYPES.BOSS, true) }];
        render(<ProgressBar toDoItems={toDoItems} />);

        const progress = screen.getByRole('progressbar');
        expect(progress).toHaveAttribute('aria-valuenow', '4');
        expect(progress).toHaveAttribute('aria-valuemax', '5');
        const points = within(progress).getAllByTestId('progress-point');
        expect(points).toHaveLength(5);
        points.slice(0, 4).forEach(point => expect(point).toHaveClass('completed'));
        expect(points[4]).not.toHaveClass('completed');
    });

    test.each([ITEM_TYPES.ITEM, ITEM_TYPES.MINI_BOSS, ITEM_TYPES.BOSS])(
        'adds and removes exactly one unit when a task of type %s changes completion',
        (itemType) => {
            const makeItems = (completed) => [{
                task: item('Task', itemType, completed),
                ...(itemType === ITEM_TYPES.BOSS ? {} : { boss: item('Boss', ITEM_TYPES.BOSS) }),
            }];
            const { rerender } = render(<ProgressBar toDoItems={makeItems(false)} />);
            const progress = screen.getByRole('progressbar');
            expect(progress).toHaveAttribute('aria-valuenow', '1');

            rerender(<ProgressBar toDoItems={makeItems(true)} />);
            expect(progress).toHaveAttribute('aria-valuenow', '2');

            rerender(<ProgressBar toDoItems={makeItems(false)} />);
            expect(progress).toHaveAttribute('aria-valuenow', '1');
            const points = within(progress).getAllByTestId('progress-point');
            expect(points[0]).toHaveClass('completed');
            points.slice(1).forEach(point => expect(point).not.toHaveClass('completed'));
        }
    );

    test('removes the starter unit when the boss name is cleared', () => {
        const { rerender } = render(<ProgressBar toDoItems={[{
            task: item('Task', ITEM_TYPES.ITEM, true),
            boss: item('Boss', ITEM_TYPES.BOSS),
        }]} />);
        expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');

        rerender(<ProgressBar toDoItems={[{
            task: item('Task', ITEM_TYPES.ITEM, true),
            boss: item('', ITEM_TYPES.BOSS),
        }]} />);
        expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
        expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '2');
    });
});
