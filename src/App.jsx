import { useRef } from 'react';
import { useSelector } from 'react-redux';
import ThemeToggle from './components/ThemeToggle';
import TodoFilters from './components/TodoFilters';
import TodoFooter from './components/TodoFooter';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';
import UndoBar from './components/UndoBar';
import { selectSaveFailed } from './store-app/todoSlice';

export default function App() {
  const saveFailed = useSelector(selectSaveFailed);
  const listRef = useRef(null);

  // Removing a task also removes the focused button. Without this, keyboard and
  // screen reader users would be sent back to the top of the page.
  const focusList = () => listRef.current?.focus();

  return (
    <div className="flex min-h-dvh flex-col items-center bg-page p-3 text-ink sm:p-5 sm:pt-10">
      <main className="w-full flex-1 rounded-xl bg-panel p-4 sm:p-5 md:w-3/4 lg:w-1/2">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
        <h1 className="p-2 text-center text-4xl font-semibold sm:text-5xl">My Todos</h1>

        {saveFailed && (
          <p
            role="alert"
            className="mt-4 rounded border border-danger-text px-3 py-2 text-danger-text"
          >
            Your browser could not save the latest changes. They will be lost when you close this
            page.
          </p>
        )}

        <TodoForm />
        <TodoFilters />
        <TodoList listRef={listRef} onTaskLeaves={focusList} />
        <TodoFooter onCleared={focusList} />
        <UndoBar onClosed={focusList} />
      </main>
    </div>
  );
}
