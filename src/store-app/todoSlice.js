import { createSelector, createSlice, nanoid } from '@reduxjs/toolkit';
import { selectFilter } from './viewSlice';

const initialState = {
  todos: [],
  // What the last delete or clear removed, with positions, so it can be undone.
  lastDeleted: null,
  saveFailed: false,
};

const removeWhere = (state, shouldRemove) => {
  const removed = state.todos
    .map((todo, index) => ({ todo, index }))
    .filter(({ todo }) => shouldRemove(todo));
  if (removed.length === 0) return;
  state.todos = state.todos.filter((todo) => !shouldRemove(todo));
  state.lastDeleted = removed;
};

const todoSlice = createSlice({
  name: 'todo',
  initialState,
  reducers: {
    addTask: {
      // Reducers must be pure, so the random id is made here, before the reducer runs.
      prepare: (text) => ({ payload: { id: nanoid(), text: text.trim() } }),
      reducer: (state, action) => {
        const { id, text } = action.payload;
        if (text) state.todos.push({ id, text, completed: false });
      },
    },

    changeTask: (state, action) => {
      const task = state.todos.find((todo) => todo.id === action.payload.id);
      const newText = action.payload.newText.trim();
      if (task && newText) task.text = newText;
    },

    toggleTask: (state, action) => {
      const task = state.todos.find((todo) => todo.id === action.payload);
      if (task) task.completed = !task.completed;
    },

    deleteTask: (state, action) => removeWhere(state, (todo) => todo.id === action.payload),

    clearCompleted: (state) => removeWhere(state, (todo) => todo.completed),

    undoDelete: (state) => {
      for (const { todo, index } of state.lastDeleted ?? []) {
        // Another tab may still have had it.
        if (!state.todos.some(({ id }) => id === todo.id)) state.todos.splice(index, 0, todo);
      }
      state.lastDeleted = null;
    },

    dismissUndo: (state) => {
      state.lastDeleted = null;
    },

    // Another tab saved a newer list.
    tasksReplaced: (state, action) => {
      state.todos = action.payload;
    },

    saveFinished: (state, action) => {
      state.saveFailed = !action.payload.ok;
    },
  },
});

export const {
  addTask,
  changeTask,
  toggleTask,
  deleteTask,
  clearCompleted,
  undoDelete,
  dismissUndo,
  tasksReplaced,
  saveFinished,
} = todoSlice.actions;

export const selectTodos = (state) => state.todo.todos;
export const selectLastDeleted = (state) => state.todo.lastDeleted;
export const selectSaveFailed = (state) => state.todo.saveFailed;

// filter() builds a new array on every call. Without memoising, useSelector would see
// a "changed" value after every action and re-render the list for nothing.
export const selectVisibleTodos = createSelector([selectTodos, selectFilter], (todos, filter) => {
  if (filter === 'all') return todos;
  return todos.filter((todo) => todo.completed === (filter === 'completed'));
});

// These return primitives, so there is nothing to memoise.
export const selectRemainingCount = (state) =>
  selectTodos(state).filter((todo) => !todo.completed).length;
export const selectHasCompleted = (state) => selectTodos(state).some((todo) => todo.completed);

export default todoSlice.reducer;
