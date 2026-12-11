import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import OfferPage from './offer-page';
import { AuthorizationStatus } from '../../types/authorization-status';
import { INITIAL_STATE } from '../../store/reducer';
import { SERVER_OFFER_DETAILS, SERVER_OFFER_PREVIEW, SERVER_REVIEW } from '../../tests/fixtures';
import { renderWithProviders } from '../../tests/test-utils';

vi.mock('../map/map', () => ({
  default: () => <section aria-label="Map of rental offers" />,
}));

function OfferPageRoute() {
  return (
    <Routes>
      <Route path="/offer/:offerId" element={<OfferPage />} />
    </Routes>
  );
}

describe('OfferPage', () => {
  it('loads and renders offer details, reviews and the authenticated review form', async () => {
    const apiClient = axios.create();
    const mock = new MockAdapter(apiClient);
    mock.onGet('/offers/1').reply(200, SERVER_OFFER_DETAILS);
    mock.onGet('/offers/1/nearby').reply(200, [{ ...SERVER_OFFER_PREVIEW, id: 2, title: 'Nearby apartment' }]);
    mock.onGet('/comments/1').reply(200, [SERVER_REVIEW]);
    renderWithProviders(<OfferPageRoute />, {
      authorizationStatus: AuthorizationStatus.Authenticated,
      initialPath: '/offer/1',
      apiClient,
      preloadedState: {
        user: { ...INITIAL_STATE.user, profile: { email: 'traveler@example.com' } },
      },
    });

    expect(await screen.findByRole('heading', { name: 'Cozy Amsterdam apartment' })).toBeInTheDocument();
    expect(screen.getByText('A bright apartment in the city centre.')).toBeInTheDocument();
    expect(screen.getByText('2 Bedrooms')).toBeInTheDocument();
    expect(screen.getByText('Max 3 adults')).toBeInTheDocument();
    expect(screen.getByText('A lovely place to stay.')).toBeInTheDocument();
    expect(screen.getByLabelText('Your review')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nearby apartment' })).toBeInTheDocument();
    expect(mock.history.get).toHaveLength(3);
    mock.restore();
  });

  it('renders the not-found page when the requested offer does not exist', async () => {
    const apiClient = axios.create();
    const mock = new MockAdapter(apiClient);
    mock.onGet('/offers/404').reply(404);
    renderWithProviders(<OfferPageRoute />, {
      authorizationStatus: AuthorizationStatus.Unauthenticated,
      initialPath: '/offer/404',
      apiClient,
    });

    expect(await screen.findByRole('heading', { name: '404 Not Found' })).toBeInTheDocument();
    mock.restore();
  });

  it('displays a request error with a link back to the main page', async () => {
    const apiClient = axios.create();
    const mock = new MockAdapter(apiClient);
    mock.onGet('/offers/1').reply(200, SERVER_OFFER_DETAILS);
    mock.onGet('/offers/1/nearby').reply(503);
    mock.onGet('/comments/1').reply(200, []);
    renderWithProviders(<OfferPageRoute />, {
      authorizationStatus: AuthorizationStatus.Unauthenticated,
      initialPath: '/offer/1',
      apiClient,
    });

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load this offer');
    expect(screen.getByRole('link', { name: 'Return to the main page' })).toHaveAttribute('href', '/');
    mock.restore();
  });
});
