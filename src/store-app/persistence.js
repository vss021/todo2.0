import { createListenerMiddleware } from '@reduxjs/toolkit';
import { parseTodos, save, TODOS_KEY, VIEW_KEY } from './storage';
import { saveFinished, selectTodos, tasksReplaced } from './todoSlice';
import { selectTheme } from './viewSlice';

/**
 * Reducers must not touch localStorage or the DOM. This middleware does it for them,
 * after the state has changed. A fresh one per store keeps tests independent.
 */
export function createPersistenceMiddleware() {
  const { middleware, startListening } = createListenerMiddleware();

  startListening({
    predicate: (action, state, previous) =>
      selectTodos(state) !== selectTodos(previous) &&
      !tasksReplaced.match(action), // Came from storage, so it is already saved.
    effect: (_action, { getState, dispatch }) => {
      dispatch(saveFinished({ ok: save(TODOS_KEY, selectTodos(getState())) }));
    },
  });

  startListening({
    predicate: (_action, state, previous) => state.view !== previous.view,
    effect: (_action, { getState }) => {
      document.documentElement.dataset.theme = selectTheme(getState());
      save(VIEW_KEY, getState().view);
    },
  });

  return middleware;
}

/** Keeps open tabs in step, so one does not save over the other's changes. */
export function syncTabs(store) {
  const onStorage = (event) => {
    // The key is null when the whole storage was cleared.
    if (event.key !== TODOS_KEY && event.key !== null) return;
    const { todos, damaged } = parseTodos(event.newValue);
    if (!damaged) store.dispatch(tasksReplaced(todos));
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}
