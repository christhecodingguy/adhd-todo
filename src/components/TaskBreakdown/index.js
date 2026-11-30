import { useRef, useState } from 'react';
import './TaskBreakdown.css';

export default function TaskBreakdown() {
    const [taskDescription, setTaskDescription] = useState('');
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

    function openChatGPT(event) {
        event.preventDefault();
        const prompt = `I need help breaking down a task into smaller tasks. Ask me questions about the following task to help me. task: ${taskDescription}`;
        window.open(`https://chatgpt.com/?q=${encodeURIComponent(prompt)}`, '_blank', 'noopener,noreferrer');
    }

    return (
        <div className="task-breakdown">
            <button
                ref={buttonRef}
                type="button"
                aria-haspopup="dialog"
                onClick={() => dialogRef.current.showModal()}
            >
                Help Break Down a Task
            </button>
            <dialog
                ref={dialogRef}
                className="task-breakdown-dialog"
                aria-labelledby="task-breakdown-heading"
                onClick={handleBackdropClick}
                onClose={() => buttonRef.current.focus()}
                onKeyDown={event => {
                    if (event.key === 'Escape') {
                        event.preventDefault();
                        closeDialog();
                    }
                }}
            >
                <h2 id="task-breakdown-heading">Task Breakdown</h2>
                <form onSubmit={openChatGPT}>
                    <label htmlFor="task-breakdown-description">What task do you want to break down? (Opens ChatGPT)</label>
                    <textarea
                        id="task-breakdown-description"
                        value={taskDescription}
                        onChange={event => setTaskDescription(event.target.value)}
                        rows="4"
                    />
                    <div className="task-breakdown-actions">
                        <button type="submit">Go</button>
                        <button type="button" onClick={closeDialog}>Close</button>
                    </div>
                </form>
            </dialog>
        </div>
    );
}
