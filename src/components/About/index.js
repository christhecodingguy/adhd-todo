import { useRef } from 'react';
import './About.css';

export default function About() {
    const dialogRef = useRef(null);
    const buttonRef = useRef(null);

    function closeDialog() {
        dialogRef.current.close();
    }

    function handleBackdropClick(event) {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) {
            closeDialog();
        }
    }

    return (
        <div className="about">
            <button ref={buttonRef} type="button" aria-haspopup="dialog" onClick={() => dialogRef.current.showModal()}>
                About
            </button>
            <dialog
                ref={dialogRef}
                className="about-dialog"
                aria-labelledby="about-heading"
                aria-describedby="about-description"
                onClick={handleBackdropClick}
                onClose={() => buttonRef.current.focus()}
                onKeyDown={event => {
                    if (event.key === 'Escape') {
                        event.preventDefault();
                        closeDialog();
                    }
                }}
            >
                <h2 id="about-heading">About One-Shot ToDo</h2>
                <div id="about-description">
                    <p>
                        One-Shot ToDo is a task planner designed for people with ADHD and other executive function challenges.
                    </p>
                    <p>
                        Think of your day as a one-shot adventure. Each level has smaller tasks and a mini-boss task. Your main boss is the biggest or most challenging task you want to tackle today. Start with smaller tasks to build momentum as you work toward the mini-bosses and your main boss.
                    </p>
                    <p>
                        Each session has room for up to seven tasks. This limit helps keep your daily plan manageable and makes it easier to see everything at a glance.
                    </p>
                    <p>
                        You can also choose a character type to reflect your mindset or set the mood. Inspired by classic fantasy role-playing games, character selection is completely optional.
                    </p>
                </div>
                <button type="button" onClick={closeDialog}>Close</button>
            </dialog>
        </div>
    );
}
