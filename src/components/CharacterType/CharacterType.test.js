import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocalstorage } from '../../hooks/useLocalstorage';
import CharacterType from '.';

const characterTypes = ['Rogue', 'Barbarian', 'Wizard', 'Bard', 'Paladin', 'Ranger', 'Artificer'];
const characterInfo = {
    Rogue: 'Low energy, easily distracted, just need a quick win.',
    Barbarian: 'High energy, ready to hyperfocus and smash through things.',
    Wizard: 'Overwhelmed by a huge task and don\'t know where to start.',
    Bard: 'Brain is buzzing with random ideas and shiny distractions.',
    Paladin: 'Feeling grounded and ready to honor my top priorities.',
    Ranger: 'Out and about, or shifting between spaces and energy levels.',
    Artificer: 'Tempted to organize my list instead of actually doing it.',
};

beforeEach(() => localStorage.clear());
afterEach(() => localStorage.clear());

function CharacterTypeWithStorage() {
    const [characterSelection, setCharacterSelection] = useLocalstorage('characterType', { characterType: '' });
    return <CharacterType characterSelection={characterSelection} setCharacterSelection={setCharacterSelection} />;
}

function openDialog() {
    const dialog = screen.getByRole('dialog', { hidden: true });
    dialog.showModal = jest.fn(() => dialog.setAttribute('open', ''));
    dialog.close = jest.fn(() => dialog.removeAttribute('open'));
    userEvent.click(screen.getByRole('button', { name: 'select character type' }));
    return dialog;
}

test('opens the mood check with all character choices', () => {
    render(<CharacterTypeWithStorage />);
    expect(screen.getByRole('button', { name: 'select character type' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Character Type (mood)' })).toBeInTheDocument();

    const dialog = openDialog();
    expect(dialog.showModal).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('dialog', { name: 'Character Type' })).toBeVisible();
    expect(within(dialog).getAllByRole('button').map(button => button.textContent))
        .toEqual([...characterTypes, 'Cancel']);
});

test.each(characterTypes)('selecting %s displays the choice and closes the dialog', type => {
    render(<CharacterTypeWithStorage />);
    const dialog = openDialog();

    userEvent.click(within(dialog).getByRole('button', { name: type }));
    expect(screen.getByRole('button', { name: type })).toBeInTheDocument();
    expect(screen.getByText(characterInfo[type])).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('characterType'))).toEqual({ characterType: type });
    expect(dialog.close).toHaveBeenCalledTimes(1);
    expect(dialog).not.toHaveAttribute('open');
});

test('cancel keeps the previously selected character', () => {
    render(<CharacterTypeWithStorage />);
    const dialog = openDialog();
    userEvent.click(within(dialog).getByRole('button', { name: 'Wizard' }));
    userEvent.click(screen.getByRole('button', { name: 'Wizard' }));
    userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    expect(screen.getByRole('button', { name: 'Wizard' })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('characterType'))).toEqual({ characterType: 'Wizard' });
    expect(dialog).not.toHaveAttribute('open');
});

test('Escape closes the dialog without changing the selection', () => {
    render(<CharacterTypeWithStorage />);
    const dialog = openDialog();
    fireEvent.keyDown(dialog, { key: 'Escape' });

    expect(dialog.close).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'select character type' })).toBeInTheDocument();
    expect(localStorage.getItem('characterType')).toBeNull();
});

test('a different character can be selected after reopening the dialog', () => {
    render(<CharacterTypeWithStorage />);
    const dialog = openDialog();
    userEvent.click(within(dialog).getByRole('button', { name: 'Wizard' }));
    userEvent.click(screen.getByRole('button', { name: 'Wizard' }));
    userEvent.click(within(dialog).getByRole('button', { name: 'Rogue' }));

    expect(screen.getByRole('button', { name: 'Rogue' })).toBeInTheDocument();
});

test('restores a selected character after remounting', () => {
    const { unmount } = render(<CharacterTypeWithStorage />);
    const dialog = openDialog();
    userEvent.click(within(dialog).getByRole('button', { name: 'Paladin' }));
    unmount();

    render(<CharacterTypeWithStorage />);
    expect(screen.getByRole('button', { name: 'Paladin' })).toBeInTheDocument();
});
