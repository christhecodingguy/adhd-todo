import { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import './OneAtATime.css';

function getIncompleteTasks(toDoItems) {
    return toDoItems.flatMap((group, groupIndex) => (
        Object.entries(group).map(([itemKey, item]) => ({
            groupIndex,
            itemKey,
            itemName: item.itemName,
            completed: item.completed,
        }))
    )).filter(item => item.itemName.trim() !== '' && !item.completed);
}

export default function OneAtATime({ toDoItems, onCompleteTask }) {
    const [isOpen, setIsOpen] = useState(false);
    const dialogRef = useRef(null);
    const incompleteTasks = useMemo(() => getIncompleteTasks(toDoItems), [toDoItems]);
    const currentTask = incompleteTasks[0];

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!isOpen) return;

        if (!currentTask) {
            if (dialog.open) dialog.close();
            setIsOpen(false);
            return;
        }

        if (!dialog.open) dialog.showModal();
    }, [currentTask, isOpen]);

    function exitMode() {
        if (dialogRef.current.open) dialogRef.current.close();
        setIsOpen(false);
    }

    return (
        <>
            <button
                type="button"
                className="one-at-a-time-launch"
                disabled={incompleteTasks.length === 0}
                onClick={() => setIsOpen(true)}
            >
                One at a Time
            </button>
            <dialog
                ref={dialogRef}
                className="one-at-a-time-dialog"
                data-testid="one-at-a-time-dialog"
                aria-labelledby="one-at-a-time-heading"
                onClose={() => setIsOpen(false)}
            >
                <h2 id="one-at-a-time-heading">One at a Time</h2>
                {currentTask && (
                    <label className="one-at-a-time-task">
                        <input
                            type="checkbox"
                            aria-label={`Complete task: ${currentTask.itemName}`}
                            checked={false}
                            onChange={() => onCompleteTask(currentTask.groupIndex, currentTask.itemKey)}
                        />
                        <span>{currentTask.itemName}</span>
                    </label>
                )}
                <button type="button" onClick={exitMode}>Exit</button>
            </dialog>
        </>
    );
}

OneAtATime.propTypes = {
    toDoItems: PropTypes.arrayOf(PropTypes.object).isRequired,
    onCompleteTask: PropTypes.func.isRequired,
};
