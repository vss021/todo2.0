import { StrictMode } from 'react';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { syncTabs } from '../src/store-app/persistence';
import { loadState, TODOS_KEY, VIEW_KEY } from '../src/store-app/storage';
import { createAppStore } from '../src/store-app/store';

const saved = () => JSON.parse(localStorage.getItem(TODOS_KEY));
const taskNames = () => screen.queryAllByRole('checkbox').map((box) => box.labels[0].textContent);
const button = (name) => screen.getByRole('button', { name });
const tasks = () => screen.getByRole('region', { name: 'Tasks' });

let stopSync;
afterEach(() => stopSync());

function renderApp(todos) {
  if (todos) localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
  const store = createAppStore(loadState());
  stopSync = syncTabs(store);
  const user = userEvent.setup();
  const view = render(
    <StrictMode>
      <Provider store={store}>
        <App />
      </Provider>
    </StrictMode>,
  );
  return { user, ...view };
}

const sample = [
  { id: '1', text: 'Apples', completed: false },
  { id: '2', text: 'Bread', completed: true },
  { id: '3', text: 'Cheese', completed: false },
];

describe('My Todos', () => {
  it('adds a task from the keyboard, oldest first, and keeps focus in the field', async () => {
    const { user } = renderApp(sample);
    const input = screen.getByLabelText('New task');
    await user.type(input, '  Dates {Enter}');
    expect(taskNames()).toEqual(['Apples', 'Bread', 'Cheese', 'Dates']);
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(screen.getByText('3 tasks left')).toBeInTheDocument();
    expect(saved()[3]).toMatchObject({ text: 'Dates', completed: false });
  });

  it('explains why a whitespace-only task is not added', async () => {
    const { user } = renderApp();
    const input = screen.getByLabelText('New task');
    await user.type(input, '   {Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a task');
    expect(input).toBeInvalid();
    expect(taskNames()).toEqual([]);
    await user.type(input, 'x');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps tasks after a refresh and never overwrites them on first render', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const { user, unmount } = renderApp(sample);
    expect(setItem).toHaveBeenCalledTimes(1); // Only the test's own write.
    await user.click(screen.getByRole('checkbox', { name: 'Apples' }));
    unmount();
    stopSync();
    renderApp();
    expect(taskNames()).toEqual(['Apples', 'Bread', 'Cheese']);
    expect(screen.getByRole('checkbox', { name: 'Apples' })).toBeChecked();
  });

  it('opens with an empty list when the saved data is corrupt', () => {
    localStorage.setItem(TODOS_KEY, '{oops');
    renderApp();
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
  });

  it('edits with Enter, cancels with Escape and returns focus to Edit', async () => {
    const { user } = renderApp(sample);
    await user.click(button('Edit Apples'));
    const editor = screen.getByLabelText('Edit task: Apples');
    expect(editor).toHaveFocus();
    await user.clear(editor);
    await user.type(editor, 'Avocado{Enter}');
    expect(button('Edit Avocado')).toHaveFocus();
    expect(saved()[0].text).toBe('Avocado');

    await user.keyboard('{Enter}');
    await user.type(screen.getByLabelText('Edit task: Avocado'), ' toast{Escape}');
    expect(button('Edit Avocado')).toHaveFocus();
    expect(taskNames()[0]).toBe('Avocado');
  });

  it('refuses to save an edit that leaves the task blank', async () => {
    const { user } = renderApp(sample);
    await user.click(button('Edit Apples'));
    const editor = screen.getByLabelText('Edit task: Apples');
    await user.clear(editor);
    await user.type(editor, ' {Enter}');
    expect(editor).toBeInvalid();
    expect(screen.getByRole('alert')).toHaveTextContent('needs some text');
    expect(saved()[0].text).toBe('Apples');
  });

  it('deletes, announces it, moves focus to the list, and undoes', async () => {
    const { user } = renderApp(sample);
    await user.click(button('Delete Bread'));
    expect(taskNames()).toEqual(['Apples', 'Cheese']);
    expect(screen.getByText('Deleted “Bread”')).toHaveAttribute('role', 'status');
    expect(tasks()).toHaveFocus();
    await user.click(button('Undo'));
    expect(taskNames()).toEqual(['Apples', 'Bread', 'Cheese']);
    expect(saved()).toEqual(sample);
    expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
  });

  it('clears completed tasks and can dismiss the undo offer', async () => {
    const { user } = renderApp(sample);
    await user.click(screen.getByRole('checkbox', { name: 'Apples' }));
    await user.click(button('Clear completed'));
    expect(taskNames()).toEqual(['Cheese']);
    expect(screen.getByText('Deleted 2 tasks')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clear completed' })).not.toBeInTheDocument();
    await user.click(button('Dismiss'));
    expect(screen.queryByText('Deleted 2 tasks')).not.toBeInTheDocument();
    expect(tasks()).toHaveFocus();
  });

  it('filters, remembers the filter, and follows a task that leaves the view', async () => {
    const { user, unmount } = renderApp(sample);
    const filters = within(screen.getByRole('group', { name: 'Filter tasks' }));
    await user.click(filters.getByRole('button', { name: 'active' }));
    expect(taskNames()).toEqual(['Apples', 'Cheese']);
    await user.click(screen.getByRole('checkbox', { name: 'Apples' }));
    expect(taskNames()).toEqual(['Cheese']);
    expect(tasks()).toHaveFocus();

    unmount();
    stopSync();
    renderApp();
    expect(button('active')).toHaveAttribute('aria-pressed', 'true');
    expect(taskNames()).toEqual(['Cheese']);
  });

  it('shows a new task even when it was added under Completed', async () => {
    localStorage.setItem(VIEW_KEY, JSON.stringify({ filter: 'completed' }));
    const { user } = renderApp(sample);
    expect(taskNames()).toEqual(['Bread']);
    await user.type(screen.getByLabelText('New task'), 'Dates{Enter}');
    expect(taskNames()).toContain('Dates');
    expect(button('all')).toHaveAttribute('aria-pressed', 'true');
  });

  it.each(['{"filter":"constructor"}', '{oops', 'null'])('ignores the damaged view settings %s', (raw) => {
    localStorage.setItem(VIEW_KEY, raw);
    renderApp(sample);
    expect(taskNames()).toHaveLength(3);
  });

  it('switches and saves the theme', async () => {
    const { user } = renderApp();
    await user.click(button('Light theme'));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(JSON.parse(localStorage.getItem(VIEW_KEY)).theme).toBe('light');
    expect(button('Dark theme')).toHaveFocus();
  });

  it('warns when the browser cannot save, and stops once it can', async () => {
    const { user } = renderApp(sample);
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    await user.click(screen.getByRole('checkbox', { name: 'Apples' }));
    expect(screen.getByRole('alert')).toHaveTextContent('could not save');
    setItem.mockRestore();
    await user.click(screen.getByRole('checkbox', { name: 'Apples' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('picks up changes from another tab without writing them back', () => {
    renderApp(sample);
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const send = (init) => act(() => window.dispatchEvent(new StorageEvent('storage', init)));
    send({ key: TODOS_KEY, newValue: JSON.stringify([sample[2]]) });
    expect(taskNames()).toEqual(['Cheese']);
    send({ key: TODOS_KEY, newValue: '{oops' });
    send({ key: 'something-else', newValue: null });
    expect(taskNames()).toEqual(['Cheese']);
    send({ key: null, newValue: null });
    expect(taskNames()).toEqual([]);
    expect(setItem).not.toHaveBeenCalled();
  });
});
