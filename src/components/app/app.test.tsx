import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from './app';
import { AuthorizationStatus, type AuthorizationStatus as AuthorizationStatusType } from '../../types/authorization-status';
import { createTestStore } from '../../tests/test-utils';

vi.mock('../main-page/main-page', () => ({
  default: () => <div data-testid="main-page">Main page</div>,
}));
vi.mock('../login-page/login-page', () => ({
  default: () => <div data-testid="login-page">Login page</div>,
}));
vi.mock('../favorites-page/favorites-page', () => ({
  default: () => <div data-testid="favorites-page">Favorites page</div>,
}));
vi.mock('../offer-page/offer-page', () => ({
  default: () => <div data-testid="offer-page">Offer page</div>,
}));
vi.mock('../not-found-page/not-found-page', () => ({
  default: () => <div data-testid="not-found-page">Not found</div>,
}));

const renderRoute = (
  path: string,
  authorizationStatus: AuthorizationStatusType = AuthorizationStatus.Unknown
) => {
  window.history.replaceState({}, '', path);
  const store = createTestStore({ authorizationStatus });

  return render(
    <Provider store={store}>
      <App />
    </Provider>
  );
};

afterEach(() => {
  window.history.replaceState({}, '', '/');
});

describe('app routing', () => {
  it('renders the main page at the root path', () => {
    renderRoute('/');

    expect(screen.getByTestId('main-page')).toBeInTheDocument();
  });

  it('renders the login page at /login', () => {
    renderRoute('/login');

    expect(screen.getByTestId('login-page')).toBeInTheDocument();
  });

  it('renders an offer page for /offer/:id', () => {
    renderRoute('/offer/42');

    expect(screen.getByTestId('offer-page')).toBeInTheDocument();
  });

  it('renders favorites for an authorized user', () => {
    renderRoute('/favorites', AuthorizationStatus.Authenticated);

    expect(screen.getByTestId('favorites-page')).toBeInTheDocument();
  });

  it('redirects an unauthenticated user from favorites to login', () => {
    renderRoute('/favorites', AuthorizationStatus.Unauthenticated);

    expect(screen.getByTestId('login-page')).toBeInTheDocument();
  });

  it('shows a loading status while authorization is unknown on the private route', () => {
    renderRoute('/favorites');

    expect(screen.getByRole('status', { name: 'Loading offers' })).toBeInTheDocument();
  });

  it('renders the not-found route for an unknown path', () => {
    renderRoute('/somewhere-else');

    expect(screen.getByTestId('not-found-page')).toBeInTheDocument();
  });
});
