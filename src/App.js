import { useEffect } from 'react';
import { useLocalstorage } from './hooks/useLocalstorage';

import './App.css';
import ToDoForm from './components/ToDoForm';
import ProgressBar from './components/ProgressBar';
import CharacterType from './components/CharacterType';
import About from './components/About';
import OneAtATime from './components/OneAtATime';
import TaskBreakdown from './components/TaskBreakdown';
import { ResetButton } from './components/ResetButton';
import { isToDoItemsList, getInitialToDoItemsList } from './shared/toDoItemsList';

const initialToDoItemsList = getInitialToDoItemsList();

function App() {
  const [toDoItems, setToDoItems] = useLocalstorage('toDoItems', [...initialToDoItemsList]);
  const [formDirtyState, setFormDirtyState] = useLocalstorage('formDirtyState', { isDirty: false });
  const [characterSelection, setCharacterSelection] = useLocalstorage('characterType', { characterType: '' });

  function resetToDoItems() {
    setToDoItems([...initialToDoItemsList]);
    setFormDirtyState({ isDirty: false });
    setCharacterSelection({ characterType: '' });
  }

  function updateToDoItems(newToDoItems) {
    const toDoItemState = typeof newToDoItems === 'function' ? newToDoItems(toDoItems) : newToDoItems;

    if (!isToDoItemsList(toDoItemState)) {
      console.error('Invalid toDoItems structure:', toDoItemState);
      return;
    }

    setToDoItems(newToDoItems);
    setFormDirtyState({ isDirty: true });
  }

  function completeOneAtATimeTask(groupIndex, itemKey) {
    updateToDoItems(currentItems => currentItems.map((group, index) => (
      index === groupIndex
        ? { ...group, [itemKey]: { ...group[itemKey], completed: true } }
        : group
    )));
  }

  useEffect(() => {
    if (!isToDoItemsList(toDoItems)) {
      setToDoItems([...initialToDoItemsList]);
      setFormDirtyState({ isDirty: false });
    }
  }, [toDoItems, setToDoItems, setFormDirtyState]);

  return (
    <div className="App container">
      <header className="app-header">
        <div className="app-title">
          <img src="/shield-and-swords.png" alt="" />
          <h1>One-Shot ToDo</h1>
        </div>
        <div className="app-header-actions">
          <About />
          <TaskBreakdown />
          <OneAtATime toDoItems={toDoItems} onCompleteTask={completeOneAtATimeTask} />
        </div>
      </header>
      <CharacterType characterSelection={characterSelection} setCharacterSelection={setCharacterSelection} />
      <ToDoForm toDoItems={toDoItems} setToDoItems={updateToDoItems} formDirtyState={formDirtyState} />
      <ResetButton resetToDoItems={resetToDoItems} />
      <ProgressBar toDoItems={toDoItems} />
    </div>
  );
}

export default App;
