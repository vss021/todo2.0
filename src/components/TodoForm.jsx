import { useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { addTask } from '../store-app/todoSlice';
import Button from './Button';

export default function TodoForm() {
  // Half-typed text matters only to this form, so it stays out of the store.
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const dispatch = useDispatch();

  const handleSubmit = (event) => {
    event.preventDefault();
    inputRef.current.focus();
    if (!input.trim()) {
      setError('Enter a task before adding it.');
      return;
    }
    dispatch(addTask(input));
    setInput('');
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8">
      <label htmlFor="new-task" className="mb-1 block text-sm text-muted">
        New task
      </label>
      <div className="flex gap-3">
        <input
          ref={inputRef}
          id="new-task"
          type="text"
          autoComplete="off"
          className="min-h-11 w-full min-w-0 rounded border border-field-border bg-field px-3 py-1 text-base transition-colors duration-150 placeholder:text-muted"
          placeholder="Enter a Todo..."
          value={input}
          aria-required="true"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'new-task-error' : undefined}
          onChange={(event) => {
            setInput(event.target.value);
            setError('');
          }}
        />
        <Button type="submit" variant="primary" className="px-6 md:w-36 md:text-lg">
          Add
        </Button>
      </div>
      {error && (
        <p id="new-task-error" role="alert" className="mt-1 text-sm text-danger-text">
          {error}
        </p>
      )}
    </form>
  );
}
