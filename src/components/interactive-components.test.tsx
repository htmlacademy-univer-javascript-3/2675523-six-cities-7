import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation } from 'react-router-dom';
import CitiesList from './cities-list/cities-list';
import FavoriteButton from './favorite-button/favorite-button';
import LoginPage from './login-page/login-page';
import OffersList from './offers-list/offers-list';
import PlaceCard from './place-card/place-card';
import ReviewForm from './review-form/review-form';
import SortingOptions from './sorting-options/sorting-options';
import { saveToken } from '../services/token';
import { AuthorizationStatus } from '../types/authorization-status';
import { INITIAL_STATE } from '../store/reducer';
import { makeOffer, SERVER_OFFER_PREVIEW, SERVER_REVIEW } from '../tests/fixtures';
import { renderWithProviders } from '../tests/test-utils';

vi.mock('../services/token', () => ({
  getToken: vi.fn(() => ''),
  saveToken: vi.fn(),
  dropToken: vi.fn(),
}));

function LocationProbe() {
  const { pathname } = useLocation();
  return <output data-testid="current-path">{pathname}</output>;
}

describe('component interactions', () => {
  it('reports the selected city when a city link is clicked', async () => {
    const user = userEvent.setup();
    const onCityClick = vi.fn();
    renderWithProviders(
      <CitiesList cities={['Paris', 'Amsterdam']} currentCity="Paris" onCityClick={onCityClick} />
    );

    await user.click(screen.getByRole('link', { name: 'Amsterdam' }));

    expect(onCityClick).toHaveBeenCalledWith('Amsterdam');
  });

  it('changes sorting when an option is selected', async () => {
    const user = userEvent.setup();
    const onSortTypeChange = vi.fn();
    renderWithProviders(<SortingOptions sortType="Popular" onSortTypeChange={onSortTypeChange} />);

    await user.click(screen.getByRole('button', { name: 'Popular' }));
    await user.click(screen.getByRole('option', { name: 'Price: low to high' }));

    expect(onSortTypeChange).toHaveBeenCalledWith('Price: low to high');
    expect(screen.getByRole('button', { name: 'Popular' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('navigates to login when an unauthenticated user selects a favorite', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <FavoriteButton
          offerId="1"
          isFavorite={false}
          buttonClassName="bookmark"
          activeClassName="bookmark--active"
          iconClassName="bookmark__icon"
          iconWidth={18}
          iconHeight={19}
        />
        <LocationProbe />
      </>,
      { authorizationStatus: AuthorizationStatus.Unauthenticated }
    );

    await user.click(screen.getByRole('button', { name: 'Add to bookmarks' }));

    expect(screen.getByTestId('current-path')).toHaveTextContent('/login');
  });

  it('dispatches a favorite status update for an authorized user', async () => {
    const user = userEvent.setup();
    const apiClient = axios.create();
    const mock = new MockAdapter(apiClient);
    mock.onPost('/favorite/1/1').reply(200, { ...SERVER_OFFER_PREVIEW, isFavorite: true });
    const offer = makeOffer({ offerId: '1' });
    const { store } = renderWithProviders(
      <FavoriteButton
        offerId="1"
        isFavorite={false}
        buttonClassName="bookmark"
        activeClassName="bookmark--active"
        iconClassName="bookmark__icon"
        iconWidth={18}
        iconHeight={19}
      />,
      {
        authorizationStatus: AuthorizationStatus.Authenticated,
        apiClient,
        preloadedState: {
          catalog: { ...INITIAL_STATE.catalog, offers: [offer] },
        },
      }
    );

    await user.click(screen.getByRole('button', { name: 'Add to bookmarks' }));
    await waitFor(() => expect(store.getState().catalog.offers[0].isFavorite).toBe(true));

    expect(mock.history.post[0].url).toBe('/favorite/1/1');
    mock.restore();
  });

  it('shows a message when the server cannot update a favorite', async () => {
    const user = userEvent.setup();
    const apiClient = axios.create();
    const mock = new MockAdapter(apiClient);
    mock.onPost('/favorite/1/1').reply(503);
    renderWithProviders(
      <FavoriteButton
        offerId="1"
        isFavorite={false}
        buttonClassName="bookmark"
        activeClassName="bookmark--active"
        iconClassName="bookmark__icon"
        iconWidth={18}
        iconHeight={19}
      />,
      { authorizationStatus: AuthorizationStatus.Authenticated, apiClient }
    );

    await user.click(screen.getByRole('button', { name: 'Add to bookmarks' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to update saved places');
    expect(screen.getByRole('button', { name: 'Add to bookmarks' })).toBeEnabled();
    mock.restore();
  });

  it('navigates from a place card to the offer route', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <PlaceCard offer={makeOffer({ offerId: 'offer-42' })} />
        <LocationProbe />
      </>
    );

    const heading = screen.getByRole('heading', { name: 'Cozy Amsterdam apartment' });
    await user.click(within(heading).getByRole('link'));

    expect(screen.getByTestId('current-path')).toHaveTextContent('/offer/offer-42');
  });

  it('marks an offer card active while the pointer is over it', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <OffersList offers={[makeOffer({ offerId: 'offer-1' })]} />
    );
    const card = screen.getByRole('article');

    await user.hover(card);
    expect(card).toHaveAttribute('data-active', 'true');

    await user.unhover(card);
    expect(card).not.toHaveAttribute('data-active');
  });

  it('submits a review and resets the form after success', async () => {
    const user = userEvent.setup();
    const apiClient = axios.create();
    const mock = new MockAdapter(apiClient);
    const comment = 'This apartment was very comfortable and the host was kind.';
    mock.onPost('/comments/1', { comment, rating: 5 }).reply(200, {
      ...SERVER_REVIEW,
      comment,
      rating: 5,
    });
    renderWithProviders(
      <ReviewForm offerId="1" isSubmitting={false} errorMessage={null} />,
      { apiClient }
    );

    await user.click(screen.getAllByRole('radio')[0]);
    await user.type(screen.getByLabelText('Your review'), comment);
    expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => expect(mock.history.post).toHaveLength(1));
    expect(JSON.parse(String(mock.history.post[0].data))).toEqual({ comment, rating: 5 });
    await waitFor(() => expect(screen.getByLabelText('Your review')).toHaveValue(''));
    expect(screen.getAllByRole('radio')[0]).not.toBeChecked();
    mock.restore();
  });

  it('submits login credentials and redirects after successful authentication', async () => {
    const user = userEvent.setup();
    const apiClient = axios.create();
    const mock = new MockAdapter(apiClient);
    mock.onPost('/login', { email: 'guest@example.com', password: 'Password1' }).reply(200, {
      email: 'guest@example.com',
      avatarUrl: '/img/guest.jpg',
      token: 'test-token',
    });
    const { store } = renderWithProviders(
      <>
        <LoginPage />
        <LocationProbe />
      </>,
      {
        authorizationStatus: AuthorizationStatus.Unauthenticated,
        initialPath: '/login',
        apiClient,
      }
    );

    await user.type(screen.getByPlaceholderText('Email'), 'guest@example.com');
    await user.type(screen.getByPlaceholderText('Password'), 'Password1');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => expect(store.getState().user.authorizationStatus).toBe(AuthorizationStatus.Authenticated));
    expect(screen.getByTestId('current-path')).toHaveTextContent('/');
    expect(saveToken).toHaveBeenCalledWith('test-token');
    expect(mock.history.post[0].url).toBe('/login');
    mock.restore();
  });

  it('displays an error after the server rejects login credentials', async () => {
    const user = userEvent.setup();
    const apiClient = axios.create();
    const mock = new MockAdapter(apiClient);
    mock.onPost('/login').reply(401);
    renderWithProviders(<LoginPage />, {
      authorizationStatus: AuthorizationStatus.Unauthenticated,
      initialPath: '/login',
      apiClient,
    });

    await user.type(screen.getByPlaceholderText('Email'), 'guest@example.com');
    await user.type(screen.getByPlaceholderText('Password'), 'Password1');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('The email or password is incorrect.');
    mock.restore();
  });

  it('selects a random quick city and applies it before navigating home', async () => {
    const user = userEvent.setup();
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const { store } = renderWithProviders(
      <>
        <LoginPage />
        <LocationProbe />
      </>,
      { authorizationStatus: AuthorizationStatus.Unauthenticated, initialPath: '/login' }
    );

    expect(screen.getByRole('link', { name: 'Amsterdam' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Amsterdam' }));

    expect(screen.getByTestId('current-path')).toHaveTextContent('/');
    expect(store.getState().catalog.city).toBe('Amsterdam');
    randomSpy.mockRestore();
  });
});
