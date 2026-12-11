import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import FavoritesPage from './favorites-page';
import { AuthorizationStatus } from '../../types/authorization-status';
import { initialState } from '../../store/reducer';
import { serverOfferPreview } from '../../tests/fixtures';
import { renderWithProviders } from '../../tests/test-utils';

describe('FavoritesPage', () => {
  it('loads favorite offers and groups them by city', async () => {
    const api = axios.create();
    const mock = new MockAdapter(api);
    mock.onGet('/favorite').reply(200, [
      { ...serverOfferPreview, isFavorite: true },
      {
        ...serverOfferPreview,
        id: 2,
        title: 'Paris hotel',
        isFavorite: true,
        city: {
          ...serverOfferPreview.city,
          name: 'Paris',
        },
      },
    ]);
    renderWithProviders(<FavoritesPage />, {
      authorizationStatus: AuthorizationStatus.Auth,
      api,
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
    const api = axios.create();
    const mock = new MockAdapter(api);
    mock.onGet('/favorite').reply(200, []);
    renderWithProviders(<FavoritesPage />, {
      authorizationStatus: AuthorizationStatus.Auth,
      api,
    });

    expect(await screen.findByText('Nothing yet saved.')).toBeInTheDocument();
    mock.restore();
  });

  it('shows a spinner while favorite offers are already loading', () => {
    const api = axios.create();
    const mock = new MockAdapter(api);
    renderWithProviders(<FavoritesPage />, {
      authorizationStatus: AuthorizationStatus.Auth,
      api,
      preloadedState: {
        catalog: { ...initialState.catalog, isFavoriteOffersLoading: true },
      },
    });

    expect(screen.getByRole('status', { name: 'Loading offers' })).toBeInTheDocument();
    expect(mock.history.get).toHaveLength(0);
    mock.restore();
  });
});
