import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MainPage from './main-page';
import { dropToken } from '../../services/token';
import { AuthorizationStatus } from '../../types/authorization-status';
import { INITIAL_STATE } from '../../store/reducer';
import { makeOffer } from '../../tests/fixtures';
import { renderWithProviders } from '../../tests/test-utils';

vi.mock('../map/map', () => ({
  default: () => <section aria-label="Map of rental offers" />,
}));
vi.mock('../../services/token', () => ({
  getToken: vi.fn(() => ''),
  saveToken: vi.fn(),
  dropToken: vi.fn(),
}));

describe('MainPage', () => {
  it('renders an empty state for a city without offers', () => {
    renderWithProviders(<MainPage />, {
      authorizationStatus: AuthorizationStatus.Unauthenticated,
    });

    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.getByText(/in Paris/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('filters by city and sorts the visible offers after user selection', async () => {
    const user = userEvent.setup();
    const offers = [
      makeOffer({ offerId: 'paris-1', title: 'Paris flat', city: 'Paris', price: 140 }),
      makeOffer({ offerId: 'amsterdam-1', title: 'Amsterdam penthouse', city: 'Amsterdam', price: 160 }),
      makeOffer({ offerId: 'amsterdam-2', title: 'Amsterdam studio', city: 'Amsterdam', price: 70 }),
    ];
    const { store } = renderWithProviders(<MainPage />, {
      authorizationStatus: AuthorizationStatus.Unauthenticated,
      preloadedState: {
        catalog: { ...INITIAL_STATE.catalog, offers },
      },
    });

    expect(screen.getByText('1 places to stay in Paris')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Amsterdam' }));
    expect(screen.getByText('2 places to stay in Amsterdam')).toBeInTheDocument();
    expect(store.getState().catalog.city).toBe('Amsterdam');

    await user.click(screen.getByRole('button', { name: 'Popular' }));
    await user.click(screen.getByRole('option', { name: 'Price: low to high' }));

    const cards = screen.getAllByRole('article');
    const cardTitles = cards.map((card) => within(card).getByRole('heading').textContent);
    expect(cardTitles).toEqual(['Amsterdam studio', 'Amsterdam penthouse']);
    expect(store.getState().catalog.sortType).toBe('Price: low to high');
  });

  it('shows the loading state while offers are being fetched', () => {
    renderWithProviders(<MainPage />, {
      authorizationStatus: AuthorizationStatus.Unauthenticated,
      preloadedState: {
        catalog: { ...INITIAL_STATE.catalog, isOffersLoading: true },
      },
    });

    expect(screen.getByRole('status', { name: 'Loading offers' })).toBeInTheDocument();
  });

  it('shows an error instead of presenting a failed request as an empty city', () => {
    renderWithProviders(<MainPage />, {
      authorizationStatus: AuthorizationStatus.Unauthenticated,
      preloadedState: {
        catalog: { ...INITIAL_STATE.catalog, offersError: 'Unable to reach the server.' },
      },
    });

    expect(screen.getByRole('alert')).toHaveTextContent('Unable to reach the server.');
    expect(screen.queryByText('No places to stay available')).not.toBeInTheDocument();
  });

  it('signs out the current user', async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(<MainPage />, {
      authorizationStatus: AuthorizationStatus.Authenticated,
      preloadedState: {
        user: {
          ...INITIAL_STATE.user,
          profile: { email: 'guest@example.com', avatarUrl: '/img/guest.jpg' },
        },
      },
    });

    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    await waitFor(() => expect(store.getState().user.authorizationStatus).toBe(AuthorizationStatus.Unauthenticated));
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(store.getState().user.profile).toBeNull();
    expect(dropToken).toHaveBeenCalledTimes(1);
  });
});
