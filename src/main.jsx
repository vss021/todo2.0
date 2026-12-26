import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App.jsx';
import './index.css';
import { syncTabs } from './store-app/persistence.js';
import { loadState } from './store-app/storage.js';
import { createAppStore } from './store-app/store.js';

const store = createAppStore(loadState());
syncTabs(store);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
