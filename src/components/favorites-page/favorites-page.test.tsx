import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FavoritesPage from './favorites-page';
import { AuthorizationStatus } from '../../types/authorization-status';
import { INITIAL_STATE } from '../../store/reducer';
import { SERVER_OFFER_PREVIEW } from '../../tests/fixtures';
import { renderWithProviders } from '../../tests/test-utils';

describe('FavoritesPage', () => {
  it('loads favorite offers and groups them by city', async () => {
    const apiClient = axios.create();
    const mock = new MockAdapter(apiClient);
    mock.onGet('/favorite').reply(200, [
      { ...SERVER_OFFER_PREVIEW, isFavorite: true },
      {
        ...SERVER_OFFER_PREVIEW,
        id: 2,
        title: 'Paris hotel',
        isFavorite: true,
        city: {
          ...SERVER_OFFER_PREVIEW.city,
          name: 'Paris',
        },
      },
    ]);
    renderWithProviders(<FavoritesPage />, {
      authorizationStatus: AuthorizationStatus.Authenticated,
      apiClient,
      preloadedState: {
        user: { ...INITIAL_STATE.user, profile: { email: 'traveler@example.com' } },
      },
    });

    expect(await screen.findByRole('heading', { name: 'Saved listing' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Amsterdam' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Paris' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Cozy Amsterdam apartment' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Paris hotel' })).toBeInTheDocument();
    expect(mock.history.get[0].url).toBe('/favorite');
    mock.restore();
  });

  it('shows the empty state when the favorites response is empty', async () => {
    const apiClient = axios.create();
    const mock = new MockAdapter(apiClient);
    mock.onGet('/favorite').reply(200, []);
    renderWithProviders(<FavoritesPage />, {
      authorizationStatus: AuthorizationStatus.Authenticated,
      apiClient,
      preloadedState: {
        user: { ...INITIAL_STATE.user, profile: { email: 'traveler@example.com' } },
      },
    });

    expect(await screen.findByText('Nothing yet saved.')).toBeInTheDocument();
    mock.restore();
  });

  it('shows a spinner while favorite offers are already loading', () => {
    const apiClient = axios.create();
    const mock = new MockAdapter(apiClient);
    renderWithProviders(<FavoritesPage />, {
      authorizationStatus: AuthorizationStatus.Authenticated,
      apiClient,
      preloadedState: {
        catalog: { ...INITIAL_STATE.catalog, isFavoriteOffersLoading: true },
      },
    });

    expect(screen.getByRole('status', { name: 'Loading offers' })).toBeInTheDocument();
    expect(mock.history.get).toHaveLength(0);
    mock.restore();
  });

  it('shows a request error instead of the empty favorites state', async () => {
    const apiClient = axios.create();
    const mock = new MockAdapter(apiClient);
    mock.onGet('/favorite').reply(503);
    renderWithProviders(<FavoritesPage />, {
      authorizationStatus: AuthorizationStatus.Authenticated,
      apiClient,
      preloadedState: {
        user: { ...INITIAL_STATE.user, profile: { email: 'traveler@example.com' } },
      },
    });

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load saved places');
    expect(screen.queryByText('Nothing yet saved.')).not.toBeInTheDocument();
    expect(screen.getByText('traveler@example.com')).toBeInTheDocument();
    mock.restore();
  });

  it('removes a favorite from the page after the server confirms the change', async () => {
    const user = userEvent.setup();
    const apiClient = axios.create();
    const mock = new MockAdapter(apiClient);
    mock.onGet('/favorite').reply(200, [{ ...SERVER_OFFER_PREVIEW, isFavorite: true }]);
    mock.onPost('/favorite/1/0').reply(200, { ...SERVER_OFFER_PREVIEW, isFavorite: false });
    renderWithProviders(<FavoritesPage />, {
      authorizationStatus: AuthorizationStatus.Authenticated,
      apiClient,
      preloadedState: {
        user: { ...INITIAL_STATE.user, profile: { email: 'traveler@example.com' } },
      },
    });

    expect(await screen.findByRole('heading', { name: 'Cozy Amsterdam apartment' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove from bookmarks' }));

    await waitFor(() => expect(screen.getByText('Nothing yet saved.')).toBeInTheDocument());
    expect(mock.history.post[0].url).toBe('/favorite/1/0');
    mock.restore();
  });
});
