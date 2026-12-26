import { describe, expect, it, vi } from 'vitest';
import { BACKUP_KEY, loadState, TODOS_KEY, VIEW_KEY } from '../src/store-app/storage';
import { createAppStore } from '../src/store-app/store';
import { addTask, clearCompleted, deleteTask, undoDelete } from '../src/store-app/todoSlice';
import { filterChanged, themeToggled } from '../src/store-app/viewSlice';

const load = (raw) => {
  localStorage.setItem(TODOS_KEY, raw);
  return loadState().todo.todos;
};

describe('persistence', () => {
  it('starts empty when nothing is saved', () => {
    expect(loadState()).toEqual({
      todo: { todos: [], lastDeleted: null, saveFailed: false },
      view: { filter: 'all', theme: 'dark' },
    });
    expect(localStorage.getItem(BACKUP_KEY)).toBeNull();
  });

  it('restores tasks and filter in a new store', () => {
    const store = createAppStore(loadState());
    store.dispatch(addTask('Apples'));
    store.dispatch(filterChanged('active'));
    const reloaded = createAppStore(loadState()).getState();
    expect(reloaded.todo.todos).toEqual(store.getState().todo.todos);
    expect(reloaded.view.filter).toBe('active');
  });

  it('saves deletes and undos, but not the undo offer itself', () => {
    const store = createAppStore(loadState());
    store.dispatch(addTask('Apples'));
    const { todos } = store.getState().todo;
    store.dispatch(deleteTask(todos[0].id));
    expect(loadState().todo).toEqual({ todos: [], lastDeleted: null, saveFailed: false });
    store.dispatch(undoDelete());
    expect(loadState().todo.todos).toEqual(todos);
  });

  it('writes only what changed', () => {
    const store = createAppStore(loadState());
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    store.dispatch(clearCompleted());
    expect(setItem).not.toHaveBeenCalled();
    store.dispatch(themeToggled());
    expect(setItem.mock.calls.map(([key]) => key)).toEqual([VIEW_KEY]);
  });

  it.each(['{not json', '', '{"a":1}', 'null', '42'])(
    'survives the damaged value %j and keeps a backup',
    (raw) => {
      expect(load(raw)).toEqual([]);
      expect(localStorage.getItem(BACKUP_KEY)).toBe(raw);
    },
  );

  it('keeps the good entries of a partly damaged list', () => {
    const list = [null, 5, { id: 'x' }, { id: 'y', text: ' ' }, { id: 'z', text: 'Good' }];
    expect(load(JSON.stringify(list))).toEqual([{ id: 'z', text: 'Good', completed: false }]);
    expect(localStorage.getItem(BACKUP_KEY)).not.toBeNull();
  });

  it('gives colliding and missing ids new ones', () => {
    const list = [{ id: 'x', text: 'A' }, { id: 'x', text: 'B' }, { text: 'C' }];
    expect(new Set(load(JSON.stringify(list)).map(({ id }) => id)).size).toBe(3);
  });

  it('copes with blocked storage', () => {
    const blocked = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    const store = createAppStore(loadState());
    store.dispatch(addTask('Apples'));
    expect(store.getState().todo).toMatchObject({ todos: [{ text: 'Apples' }], saveFailed: true });
  });
});
