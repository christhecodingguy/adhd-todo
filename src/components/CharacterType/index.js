import { useRef } from 'react';
import PropTypes from 'prop-types';
import './CharacterType.css';

const characterInfo = {
    Rogue: 'Low energy, easily distracted, just need a quick win.',
    Barbarian: 'High energy, ready to hyperfocus and smash through things.',
    Wizard: 'Overwhelmed by a huge task and don\'t know where to start.',
    Bard: 'Brain is buzzing with random ideas and shiny distractions.',
    Paladin: 'Feeling grounded and ready to honor my top priorities.',
    Ranger: 'Out and about, or shifting between spaces and energy levels.',
    Artificer: 'Tempted to organize my list instead of actually doing it.',
};

const characterTypes = Object.keys(characterInfo);

export default function CharacterType({ characterSelection, setCharacterSelection }) {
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
            {characterSelection.characterType && (
                <p className="character-info" aria-live="polite">
                    {characterInfo[characterSelection.characterType]}
                </p>
            )}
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

CharacterType.propTypes = {
    characterSelection: PropTypes.shape({
        characterType: PropTypes.string.isRequired,
    }).isRequired,
    setCharacterSelection: PropTypes.func.isRequired,
};
