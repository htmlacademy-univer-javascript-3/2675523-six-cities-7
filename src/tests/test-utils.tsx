import { configureStore } from '@reduxjs/toolkit';
import axios, { type AxiosInstance } from 'axios';
import { type ReactElement } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { render } from '@testing-library/react';
import { AuthorizationStatus, type AuthorizationStatus as AuthorizationStatusType } from '../types/authorization-status';
import reducer, { INITIAL_STATE, type State } from '../store/reducer';

type TestStoreOptions = {
  authorizationStatus?: AuthorizationStatusType;
  preloadedState?: Partial<State>;
  apiClient?: AxiosInstance;
};

export const createTestStore = ({
  authorizationStatus = AuthorizationStatus.Unknown,
  preloadedState = {},
  apiClient = axios.create(),
}: TestStoreOptions = {}) => configureStore({
  reducer,
  preloadedState: {
    catalog: { ...INITIAL_STATE.catalog, ...preloadedState.catalog },
    user: {
      ...INITIAL_STATE.user,
      ...preloadedState.user,
      authorizationStatus,
    },
    offerPage: { ...INITIAL_STATE.offerPage, ...preloadedState.offerPage },
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({
    thunk: { extraArgument: apiClient },
  }),
});

type RenderOptions = {
  authorizationStatus?: AuthorizationStatusType;
  initialPath?: string;
} & Omit<TestStoreOptions, 'authorizationStatus'>;

export const renderWithProviders = (
  ui: ReactElement,
  { authorizationStatus = AuthorizationStatus.Unknown, initialPath = '/', preloadedState, apiClient }: RenderOptions = {}
) => {
  const store = createTestStore({ authorizationStatus, preloadedState, apiClient });
  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[initialPath]}>{ui}</MemoryRouter>
    </Provider>
  );

  return { store, ...view };
};
