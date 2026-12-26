import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useDispatch } from 'react-redux';
import { changeTask, deleteTask, toggleTask } from '../store-app/todoSlice';
import Button from './Button';
import TodoEditor from './TodoEditor';

export default function TodoItem({ todo, leavesWhenToggled, onLeave }) {
  const [isEditing, setIsEditing] = useState(false);
  const editButtonRef = useRef(null);
  const dispatch = useDispatch();

  const closeEditor = () => {
    // The Edit button has to be back on the page before it can take focus.
    flushSync(() => setIsEditing(false));
    editButtonRef.current?.focus();
  };

  if (isEditing) {
    return (
      <li className="rounded bg-item px-4 py-2">
        <TodoEditor
          text={todo.text}
          onSave={(newText) => {
            dispatch(changeTask({ id: todo.id, newText }));
            closeEditor();
          }}
          onCancel={closeEditor}
        />
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-center justify-end gap-2 rounded bg-item px-4 py-2">
      <label className="flex min-h-11 min-w-0 flex-1 basis-40 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          className="h-5 w-5 shrink-0 cursor-pointer accent-accent"
          checked={todo.completed}
          onChange={() => {
            dispatch(toggleTask(todo.id));
            if (leavesWhenToggled) onLeave();
          }}
        />
        <span
          className={`min-w-0 [overflow-wrap:anywhere] ${
            todo.completed ? 'text-muted line-through' : ''
          }`}
        >
          {todo.text}
        </span>
      </label>
      <div className="flex gap-2">
        <Button
          ref={editButtonRef}
          aria-label={`Edit ${todo.text}`}
          onClick={() => setIsEditing(true)}
        >
          Edit
        </Button>
        <Button
          variant="quietDanger"
          aria-label={`Delete ${todo.text}`}
          onClick={() => {
            dispatch(deleteTask(todo.id));
            onLeave();
          }}
        >
          Delete
        </Button>
      </div>
    </li>
  );
}
