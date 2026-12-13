import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation } from 'react-router-dom';
import PageHeader from './page-header';
import PrivateRoute from '../private-route/private-route';
import { AuthorizationStatus } from '../../types/authorization-status';
import { INITIAL_STATE } from '../../store/reducer';
import { makeOffer } from '../../tests/fixtures';
import { renderWithProviders } from '../../tests/test-utils';

function LocationProbe() {
  const { pathname } = useLocation();
  return <output data-testid="current-path">{pathname}</output>;
}

describe('PageHeader', () => {
  it('shows the signed-in user, favorite count and a working sign-out action', async () => {
    const user = userEvent.setup();
    localStorage.setItem('six-cities-token', 'test-token');
    const { container, store } = renderWithProviders(
      <>
        <PrivateRoute><PageHeader /></PrivateRoute>
        <LocationProbe />
      </>,
      {
        authorizationStatus: AuthorizationStatus.Authenticated,
        initialPath: '/favorites',
        preloadedState: {
          catalog: {
            ...INITIAL_STATE.catalog,
            offers: [makeOffer({ isFavorite: true }), makeOffer({ offerId: 'offer-2', isFavorite: true })],
          },
          user: { ...INITIAL_STATE.user, profile: { email: 'traveler@example.com', avatarUrl: '/img/avatar.jpg' } },
        },
      }
    );

    expect(screen.getByRole('link', { name: /traveler@example.com/ })).toHaveAttribute('href', '/favorites');
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(container.querySelector('.header__avatar')).toHaveAttribute('src', '/img/avatar.jpg');

    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(store.getState().user.authorizationStatus).toBe(AuthorizationStatus.Unauthenticated);
    expect(store.getState().user.profile).toBeNull();
    expect(localStorage.getItem('six-cities-token')).toBeNull();
    expect(screen.getByTestId('current-path')).toHaveTextContent('/login');
  });

  it('shows a sign-in link for an unauthenticated user', () => {
    renderWithProviders(<PageHeader />, { authorizationStatus: AuthorizationStatus.Unauthenticated });

    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
  });
});
