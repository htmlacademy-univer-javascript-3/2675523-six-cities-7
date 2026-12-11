import { configureStore } from '@reduxjs/toolkit';
import axios, { type AxiosInstance } from 'axios';
import { type ReactElement } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { render } from '@testing-library/react';
import { AuthorizationStatus, type AuthorizationStatus as AuthorizationStatusType } from '../types/authorization-status';
import reducer, { initialState, type State } from '../store/reducer';

type TestStoreOptions = {
  authorizationStatus?: AuthorizationStatusType;
  preloadedState?: Partial<State>;
  api?: AxiosInstance;
};

export const createTestStore = ({
  authorizationStatus = AuthorizationStatus.Unknown,
  preloadedState = {},
  api = axios.create(),
}: TestStoreOptions = {}) => configureStore({
  reducer,
  preloadedState: {
    catalog: { ...initialState.catalog, ...preloadedState.catalog },
    user: {
      ...initialState.user,
      ...preloadedState.user,
      authorizationStatus,
    },
    offerPage: { ...initialState.offerPage, ...preloadedState.offerPage },
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({
    thunk: { extraArgument: api },
  }),
});

type RenderOptions = {
  authorizationStatus?: AuthorizationStatusType;
  initialPath?: string;
} & Omit<TestStoreOptions, 'authorizationStatus'>;

export const renderWithProviders = (
  ui: ReactElement,
  { authorizationStatus = AuthorizationStatus.Unknown, initialPath = '/', preloadedState, api }: RenderOptions = {}
) => {
  const store = createTestStore({ authorizationStatus, preloadedState, api });
  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[initialPath]}>{ui}</MemoryRouter>
    </Provider>
  );

  return { store, ...view };
};
