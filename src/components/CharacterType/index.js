import { useRef } from 'react';
import { useLocalstorage } from '../../hooks/useLocalstorage';
import './CharacterType.css';

const characterTypes = [
    'Rogue',
    'Barbarian',
    'Wizard',
    'Bard',
    'Paladin',
    'Ranger',
    'Artificer',
];

export default function CharacterType() {
    const [characterSelection, setCharacterSelection] = useLocalstorage('characterType', { characterType: '' });
    const dialogRef = useRef(null);
    const buttonRef = useRef(null);

    function selectCharacter(type) {
        setCharacterSelection({ characterType: type });
        dialogRef.current.close();
    }

    return (
        <fieldset className="character-type">
            <legend>Character Type (mood)</legend>
            <button ref={buttonRef} type="button" aria-haspopup="dialog" onClick={() => dialogRef.current.showModal()}>
                {characterSelection.characterType || 'select character type'}
            </button>
            <dialog
                ref={dialogRef}
                className="character-dialog"
                aria-labelledby="character-dialog-heading"
                onClose={() => buttonRef.current.focus()}
                onKeyDown={event => {
                    if (event.key === 'Escape') {
                        event.preventDefault();
                        dialogRef.current.close();
                    }
                }}
            >
                <h2 id="character-dialog-heading">Character Type</h2>
                <p>Choose a character type to match your mood.</p>
                <div className="character-options">
                    {characterTypes.map(type => (
                        <button key={type} type="button" onClick={() => selectCharacter(type)}>
                            {type}
                        </button>
                    ))}
                </div>
                <button type="button" className="character-cancel" onClick={() => dialogRef.current.close()}>
                    Cancel
                </button>
            </dialog>
        </fieldset>
    );
}
