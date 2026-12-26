import { createSlice } from '@reduxjs/toolkit';

export const FILTERS = ['all', 'active', 'completed'];

const viewSlice = createSlice({
  name: 'view',
  initialState: { filter: 'all', theme: 'dark' },
  reducers: {
    filterChanged: (state, action) => {
      state.filter = action.payload;
    },
    themeToggled: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
  },
  extraReducers: (builder) => {
    // A new task would be invisible under "Completed". Matched by name because
    // todoSlice already imports this file for its selector.
    builder.addCase('todo/addTask', (state) => {
      if (state.filter === 'completed') state.filter = 'all';
    });
  },
});

export const { filterChanged, themeToggled } = viewSlice.actions;

export const selectFilter = (state) => state.view.filter;
export const selectTheme = (state) => state.view.theme;

export default viewSlice.reducer;
