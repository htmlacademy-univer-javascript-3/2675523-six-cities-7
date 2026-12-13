import { configureStore } from '@reduxjs/toolkit';
import reducer from './reducer';
import createApiClient from '../services/api';

const API_CLIENT = createApiClient();

const store = configureStore({
  reducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({
    thunk: {
      extraArgument: API_CLIENT,
    },
  }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
