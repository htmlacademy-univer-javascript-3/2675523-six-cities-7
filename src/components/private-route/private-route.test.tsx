import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { useLocation } from 'react-router-dom';
import PrivateRoute from './private-route';
import { AuthorizationStatus } from '../../types/authorization-status';
import { renderWithProviders } from '../../tests/test-utils';

function LocationProbe() {
  const { pathname } = useLocation();
  return <output data-testid="current-path">{pathname}</output>;
}

describe('PrivateRoute', () => {
  it('renders its child for an authorized user', () => {
    renderWithProviders(
      <>
        <PrivateRoute><div>Saved places</div></PrivateRoute>
        <LocationProbe />
      </>,
      { authorizationStatus: AuthorizationStatus.Authenticated, initialPath: '/favorites' }
    );

    expect(screen.getByText('Saved places')).toBeInTheDocument();
    expect(screen.getByTestId('current-path')).toHaveTextContent('/favorites');
  });

  it('redirects an unauthenticated user to the login route', () => {
    renderWithProviders(
      <>
        <PrivateRoute><div>Saved places</div></PrivateRoute>
        <LocationProbe />
      </>,
      { authorizationStatus: AuthorizationStatus.Unauthenticated, initialPath: '/favorites' }
    );

    expect(screen.queryByText('Saved places')).not.toBeInTheDocument();
    expect(screen.getByTestId('current-path')).toHaveTextContent('/login');
  });

  it('shows a loading status while authorization is unknown', () => {
    renderWithProviders(
      <PrivateRoute><div>Saved places</div></PrivateRoute>,
      { initialPath: '/favorites' }
    );

    expect(screen.getByRole('status', { name: 'Loading offers' })).toBeInTheDocument();
    expect(screen.queryByText('Saved places')).not.toBeInTheDocument();
  });
});
