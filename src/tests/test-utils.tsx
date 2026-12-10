import { configureStore } from '@reduxjs/toolkit';
import { type ReactElement } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { render } from '@testing-library/react';
import { AuthorizationStatus, type AuthorizationStatus as AuthorizationStatusType } from '../types/authorization-status';
import reducer, { initialState } from '../store/reducer';

export const createTestStore = (
  authorizationStatus: AuthorizationStatusType = AuthorizationStatus.Unknown
) => configureStore({
  reducer,
  preloadedState: {
    ...initialState,
    user: {
      ...initialState.user,
      authorizationStatus,
    },
  },
});

type RenderOptions = {
  authorizationStatus?: AuthorizationStatusType;
  initialPath?: string;
};

export const renderWithProviders = (
  ui: ReactElement,
  { authorizationStatus = AuthorizationStatus.Unknown, initialPath = '/' }: RenderOptions = {}
) => {
  const store = createTestStore(authorizationStatus);
  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[initialPath]}>{ui}</MemoryRouter>
    </Provider>
  );

  return { store, ...view };
};
