import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { setupStore } from './store';
import App from './App';

test('renders login page by default for unauthenticated users', () => {
  const store = setupStore();
  render(
    <Provider store={store}>
      <App />
    </Provider>
  );
  const brandTitle = screen.getByText(/NeuroSync/i);
  expect(brandTitle).toBeInTheDocument();
});
