import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import sessionReducer from './slices/sessionSlice';
import readingReducer from './slices/readingSlice';
import planReducer from './slices/planSlice';

export const setupStore = (preloadedState = {}) => {
  return configureStore({
    reducer: {
      auth: authReducer,
      sessions: sessionReducer,
      readings: readingReducer,
      plans: planReducer,
    },
    preloadedState,
  });
};

export const store = setupStore();

export default store;
