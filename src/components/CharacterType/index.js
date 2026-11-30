import { useRef } from 'react';
import PropTypes from 'prop-types';
import './CharacterType.css';

const characterInfo = {
    Rogue: 'Low energy, easily distracted, just need a quick win. Getting even one task done can help build momentum.',
    Barbarian: 'High energy, ready to hyperfocus and smash through things. Use focus mode to make the best use of your energy.',
    Wizard: 'Overwhelmed by a huge task and don\'t know where to start. Use "help break down a task" to get started.',
    Bard: 'Brain is buzzing with random ideas and shiny distractions. Write them down so you can get started!'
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
