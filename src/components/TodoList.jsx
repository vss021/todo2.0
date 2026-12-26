import { useSelector } from 'react-redux';
import { selectVisibleTodos } from '../store-app/todoSlice';
import { selectFilter } from '../store-app/viewSlice';
import TodoItem from './TodoItem';

const EMPTY_MESSAGES = {
  all: 'No tasks yet. Add your first one above.',
  active: 'Nothing left to do.',
  completed: 'No completed tasks yet.',
};

export default function TodoList({ listRef, onTaskLeaves }) {
  const todos = useSelector(selectVisibleTodos);
  const filter = useSelector(selectFilter);

  return (
    <section
      ref={listRef}
      tabIndex={-1}
      aria-label="Tasks"
      className="mt-4 rounded-lg bg-tray p-3"
    >
      {todos.length === 0 ? (
        <p className="py-6 text-center">{EMPTY_MESSAGES[filter]}</p>
      ) : (
        // Safari stops announcing a list without bullets unless the role is explicit.
        <ul role="list" className="space-y-3">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              leavesWhenToggled={filter !== 'all'}
              onLeave={onTaskLeaves}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
