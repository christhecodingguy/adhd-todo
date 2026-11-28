import React, { useEffect } from 'react';
import PropTypes from 'prop-types';

import { useLocalstorage } from '../../hooks/useLocalstorage';

import LevelTasks from './LevelTasks';
import BossTask from './BossTask';

import './ToDoForm.css';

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
                setCompletedForItem={setCompletedForItem} />

            {/* Conditionally render LevelTasks for the second level if miniBoss item name is not empty */}
            {
                toDoItems[0].miniBoss.itemName !== '' ?
                    (<LevelTasks
                        toDoItems={toDoItems}
                        index={1}
                        setItemNameForItem={setItemNameForItem}
                        setCompletedForItem={setCompletedForItem}
                        collapsedState={collapsedState}
                        toggleLevel2CollapsedState={toggleLevel2CollapsedState} />
                    )
                    : ''
            }

            {/* Render BossTask */}
            <BossTask toDoItems={toDoItems}
                setItemNameForItem={setItemNameForItem}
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