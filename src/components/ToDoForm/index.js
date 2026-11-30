import React, { useEffect } from 'react';
import PropTypes from 'prop-types';

import { useLocalstorage } from '../../hooks/useLocalstorage';
import { confirm } from '../../shared/confirm';

import LevelTasks from './LevelTasks';
import BossTask from './BossTask';

import './ToDoForm.css';

const taskSlots = [
    [0, 'item1'], [0, 'item2'], [0, 'miniBoss'],
    [1, 'item1'], [1, 'item2'], [1, 'miniBoss'],
    [2, 'boss'],
];

export default function ToDoForm({ toDoItems, setToDoItems, formDirtyState }) {
    // Hook to manage local storage state for collapsed state
    const [collapsedState, setCollapsed] = useLocalstorage('level2Collapsed', { collapsed: true });

    // Effect to reset collapsed state when form is not dirty
    useEffect(() => {
        if (!formDirtyState.isDirty) {
            setCollapsed({ collapsed: true });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps -- want to run only when formDirtyState changes
    }, [formDirtyState]);

    // Function to update state for a specific item
    function setStateForItem(index, itemKey, key, state) {
        setToDoItems(currentItemsState => {
            const newItemState = [...currentItemsState];
            newItemState[index] = {
                ...newItemState[index],
                [itemKey]: {
                    ...newItemState[index][itemKey],
                    [key]: state
                }
            };
            return newItemState;
        });
    }

    // Helper function to set completed status for an item
    const setCompletedForItem = (index, itemKey) => (completed) => setStateForItem(index, itemKey, 'completed', completed);
    
    // Helper function to set item name for an item
    const setItemNameForItem = (index, itemKey) => (itemName) => setStateForItem(index, itemKey, 'itemName', itemName);

    function pasteTasksForItem(index, itemKey) {
        return event => {
            const text = event.clipboardData.getData('text/plain');
            if (!/[\r\n]/.test(text)) return;

            event.preventDefault();
            const lines = text.split(/\r\n|\r|\n/);
            if (lines[lines.length - 1] === '') lines.pop();
            const start = taskSlots.findIndex(([group, key]) => group === index && key === itemKey);
            const slots = taskSlots.slice(start, start + lines.length);
            const hasExistingTasks = taskSlots.some(([group, key]) => toDoItems[group][key].itemName !== '');
            const hasOverflow = lines.length > slots.length;
            const warnings = [];
            if (hasExistingTasks) warnings.push('Some existing tasks may be overwritten.');
            if (hasOverflow) warnings.push('Some pasted lines will not fit and will be lost.');

            function applyPaste() {
                setToDoItems(currentItems => {
                    const updatedItems = currentItems.map(group => ({ ...group }));
                    slots.forEach(([group, key], lineIndex) => {
                        updatedItems[group][key] = {
                            ...currentItems[group][key],
                            itemName: lines[lineIndex],
                            completed: false,
                        };
                    });
                    return updatedItems;
                });
                if (slots.some(([group]) => group === 1)) setCollapsed({ collapsed: false });
            }

            if (warnings.length) {
                confirm(`${warnings.join(' ')} Continue?`).then(confirmed => {
                    if (confirmed) applyPaste();
                });
            } else {
                applyPaste();
            }
        };
    }

    // Function to toggle the collapsed state of level 2 tasks and reset their items if opening
    function toggleLevel2CollapsedState() {
        if (!collapsedState.collapsed) {
            setToDoItems(currentItemsState => {
                const newItemState = [...currentItemsState];
                newItemState[1] = {
                    item1: { itemName: '', completed: false, itemType: 'item' },
                    item2: { itemName: '', completed: false, itemType: 'item' },
                    miniBoss: { itemName: '', completed: false, itemType: 'mini_boss' },
                };
                return newItemState;
            });
        }

        setCollapsed({ collapsed: !collapsedState.collapsed });
    }

    // Render the component
    return (
        <div id="to-do-form">
            {/* Render LevelTasks for the first level */}
            <LevelTasks
                toDoItems={toDoItems}
                index={0}
                setItemNameForItem={setItemNameForItem}
                pasteTasksForItem={pasteTasksForItem}
                setCompletedForItem={setCompletedForItem} />

            {/* Conditionally render LevelTasks for the second level if miniBoss item name is not empty */}
            {
                (toDoItems[0].miniBoss.itemName !== '' || Object.values(toDoItems[1]).some(item => item.itemName !== '')) ?
                    (<LevelTasks
                        toDoItems={toDoItems}
                        index={1}
                        setItemNameForItem={setItemNameForItem}
                        pasteTasksForItem={pasteTasksForItem}
                        setCompletedForItem={setCompletedForItem}
                        collapsedState={collapsedState}
                        toggleLevel2CollapsedState={toggleLevel2CollapsedState} />
                    )
                    : ''
            }

            {/* Render BossTask */}
            <BossTask toDoItems={toDoItems}
                setItemNameForItem={setItemNameForItem}
                pasteTasksForItem={pasteTasksForItem}
                setCompletedForItem={setCompletedForItem} />
        </div>
    );
}

// PropTypes validation for the component
ToDoForm.propTypes = {
    toDoItems: PropTypes.arrayOf(PropTypes.object).isRequired,
    setToDoItems: PropTypes.func.isRequired,
    formDirtyState: PropTypes.shape({
        isDirty: PropTypes.bool.isRequired,
    }).isRequired,
};