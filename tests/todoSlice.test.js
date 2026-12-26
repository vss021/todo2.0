import { describe, expect, it } from 'vitest';
import { createAppStore } from '../src/store-app/store';
import reducer, {
  addTask,
  changeTask,
  clearCompleted,
  deleteTask,
  dismissUndo,
  selectHasCompleted,
  selectRemainingCount,
  selectVisibleTodos,
  tasksReplaced,
  toggleTask,
  undoDelete,
} from '../src/store-app/todoSlice';
import { filterChanged, themeToggled } from '../src/store-app/viewSlice';

const a = { id: 'a', text: 'Apples', completed: false };
const b = { id: 'b', text: 'Bread', completed: true };
const c = { id: 'c', text: 'Cheese', completed: true };
const start = { todos: [a, b, c], lastDeleted: null, saveFailed: false };
const run = (state, ...actions) => actions.reduce(reducer, state);

describe('todo slice', () => {
  it('adds trimmed tasks to the end with unique ids', () => {
    const { todos } = run(start, addTask('  Dates '), addTask('Dates'));
    expect(todos[3]).toMatchObject({ text: 'Dates', completed: false });
    expect(todos[3].id).not.toBe(todos[4].id);
  });

  it('ignores blank text and unknown ids', () => {
    expect(run(start, addTask('   '))).toBe(start);
    expect(run(start, changeTask({ id: 'a', newText: '  ' }))).toBe(start);
    expect(run(start, changeTask({ id: 'x', newText: 'New' }), toggleTask('x'))).toBe(start);
  });

  it('changes and toggles only the matching task', () => {
    const { todos } = run(start, changeTask({ id: 'a', newText: 'Avocado ' }), toggleTask('b'));
    expect(todos).toEqual([{ ...a, text: 'Avocado' }, { ...b, completed: false }, c]);
  });

  it('puts a deleted task back in its place', () => {
    const deleted = run(start, deleteTask('b'));
    expect(deleted.todos).toEqual([a, c]);
    expect(run(deleted, undoDelete())).toEqual(start);
  });

  it('clears completed tasks and restores all of them', () => {
    const cleared = run(start, clearCompleted());
    expect(cleared.todos).toEqual([a]);
    expect(run(cleared, undoDelete()).todos).toEqual([a, b, c]);
  });

  it('keeps the earlier undo when a delete matches nothing', () => {
    const deleted = run(start, deleteTask('b'));
    expect(run(deleted, deleteTask('missing'))).toBe(deleted);
  });

  it('does not duplicate a task that came back from another tab', () => {
    const state = run(start, deleteTask('b'), tasksReplaced([a, b, c]), undoDelete());
    expect(state.todos).toEqual([a, b, c]);
  });

  it('forgets the deleted task once undo is dismissed', () => {
    expect(run(start, deleteTask('b'), dismissUndo(), undoDelete()).todos).toEqual([a, c]);
  });
});

describe('selectors', () => {
  const createStore = () =>
    createAppStore({ todo: start, view: { filter: 'all', theme: 'dark' } });

  it('selects by filter and counts what is left', () => {
    const store = createStore();
    expect(selectVisibleTodos(store.getState())).toEqual([a, b, c]);
    store.dispatch(filterChanged('active'));
    expect(selectVisibleTodos(store.getState())).toEqual([a]);
    store.dispatch(filterChanged('completed'));
    expect(selectVisibleTodos(store.getState())).toEqual([b, c]);
    expect(selectRemainingCount(store.getState())).toBe(1);
    expect(selectHasCompleted(store.getState())).toBe(true);
  });

  it('returns the same array until the tasks or the filter change', () => {
    const store = createStore();
    store.dispatch(filterChanged('completed'));
    const before = selectVisibleTodos(store.getState());
    store.dispatch(themeToggled());
    expect(selectVisibleTodos(store.getState())).toBe(before);
    store.dispatch(toggleTask('a'));
    expect(selectVisibleTodos(store.getState())).not.toBe(before);
  });
});
