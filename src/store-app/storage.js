import { nanoid } from '@reduxjs/toolkit';
import { FILTERS } from './viewSlice';

// Prefixed because every app served from localhost:5173 shares one localStorage.
export const TODOS_KEY = 'redux-store-app:todos';
export const BACKUP_KEY = 'redux-store-app:todos:backup';
export const VIEW_KEY = 'redux-store-app:view'; // Also read by the script in index.html.

/** Turns a stored string into usable todos. `damaged` means something had to be left out. */
export function parseTodos(raw) {
  if (raw === null) return { todos: [], damaged: false };

  let saved;
  try {
    saved = JSON.parse(raw);
  } catch {
    return { todos: [], damaged: true };
  }
  if (!Array.isArray(saved)) return { todos: [], damaged: true };

  const usedIds = new Set();
  const todos = [];
  for (const entry of saved) {
    if (typeof entry?.text !== 'string' || !entry.text.trim()) continue;

    const hasUsableId = typeof entry.id === 'string' && !usedIds.has(entry.id);
    const id = hasUsableId ? entry.id : nanoid();
    usedIds.add(id);
    todos.push({ id, text: entry.text, completed: entry.completed === true });
  }
  return { todos, damaged: todos.length !== saved.length };
}

function loadTodos() {
  try {
    const raw = localStorage.getItem(TODOS_KEY);
    const { todos, damaged } = parseTodos(raw);
    // The next save replaces the stored value, so keep a copy of what we could not read.
    if (damaged) localStorage.setItem(BACKUP_KEY, raw);
    return todos;
  } catch {
    return []; // Storage is blocked.
  }
}

function loadFilter() {
  try {
    const { filter } = JSON.parse(localStorage.getItem(VIEW_KEY));
    return FILTERS.includes(filter) ? filter : 'all';
  } catch {
    return 'all'; // Nothing saved, damaged or blocked.
  }
}

/** The preloaded state for the store. */
export function loadState() {
  return {
    todo: { todos: loadTodos(), lastDeleted: null, saveFailed: false },
    // index.html has already resolved the saved or system theme.
    view: { filter: loadFilter(), theme: document.documentElement.dataset.theme },
  };
}

/** Returns false when the browser refuses the write (storage full or blocked). */
export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
