import { configureStore } from '@reduxjs/toolkit';
import { createPersistenceMiddleware } from './persistence';
import todoReducer from './todoSlice';
import viewReducer from './viewSlice';

export const createAppStore = (preloadedState) =>
  configureStore({
    reducer: { todo: todoReducer, view: viewReducer },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(createPersistenceMiddleware()),
  });
