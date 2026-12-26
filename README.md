# My Todos (Redux Toolkit)

A small todo list that shows the core of Redux Toolkit: slices, memoised selectors and listener middleware. Tasks are kept in the browser's localStorage; there is no backend.

Add, edit, complete and delete tasks (with undo), filter them, clear completed ones, and switch between light and dark themes. Everything works from the keyboard: Enter saves an edit, Escape cancels it.

## Setup

Needs Node 22.12 or newer.

```bash
npm install
npm run dev
```

There are no environment variables.

| Script | Does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serves the build |
| `npm run lint` | ESLint |
| `npm test` | Vitest and Testing Library |

## How it fits together

```
src/
  store-app/
    todoSlice.js    tasks: reducers, actions, selectors
    viewSlice.js    filter and theme
    persistence.js  listener middleware that saves changes; keeps open tabs in step
    storage.js      reading, checking and writing localStorage
    store.js        createAppStore(), so each test gets its own store
  components/       the screen
tests/
```

- **Slices.** Reducers only change state. The random id for a new task is made in `prepare`, because reducers must be pure.
- **Memoised selector.** `selectVisibleTodos` returns the same array until the tasks or the filter change, so unrelated actions do not re-render the list.
- **Listener middleware.** Writing to localStorage and setting the theme on the page are side effects, so they run after the reducers, in one place.
- **Local state stays local.** Half-typed text lives in the form's `useState`, not in the store.

## Saved data

| Key | Holds |
|---|---|
| `redux-store-app:todos` | `[{ id, text, completed }]` |
| `redux-store-app:todos:backup` | The original text, if something in the list could not be read |
| `redux-store-app:view` | `{ filter, theme }`; the system theme is used until you choose |
