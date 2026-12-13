import axios, { type AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { configureStore } from '@reduxjs/toolkit';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { adaptOfferDetails, adaptOfferPreview } from '../services/server-data-adapter';
import { INITIAL_STATE, type State } from './reducer';
import reducer from './reducer';
import { changeFavoriteStatus, fetchFavoriteOffers, fetchOffers } from './api-actions';
import { fetchOfferPage, postReview } from './offer-page-actions';
import { checkAuthorization, login } from './authorization-actions';
import { REVIEW_FIXTURE, SERVER_OFFER_DETAILS, SERVER_OFFER_PREVIEW, SERVER_REVIEW } from '../tests/fixtures';

const createStore = (apiClient: AxiosInstance, preloadedState: State = INITIAL_STATE) => configureStore({
  reducer,
  preloadedState,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({
    thunk: { extraArgument: apiClient },
  }),
});

describe('async actions', () => {
  let apiClient: AxiosInstance;
  let mock: MockAdapter;
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    localStorage.clear();
    apiClient = axios.create();
    mock = new MockAdapter(apiClient);
    store = createStore(apiClient);
  });

  afterEach(() => {
    mock.restore();
  });

  it('fetches and adapts offers from the catalog endpoint', async () => {
    mock.onGet('/offers').reply(200, [SERVER_OFFER_PREVIEW]);

    const offers = await store.dispatch(fetchOffers()).unwrap();

    expect(mock.history.get[0].url).toBe('/offers');
    expect(offers).toEqual([adaptOfferPreview(SERVER_OFFER_PREVIEW)]);
  });

  it('returns a rejected action when fetching offers fails', async () => {
    mock.onGet('/offers').reply(500);

    const result = await store.dispatch(fetchOffers());

    expect(fetchOffers.rejected.match(result)).toBe(true);
    expect(mock.history.get).toHaveLength(1);
  });

  it('checks the current session, saves its token and updates authorization state', async () => {
    mock.onGet('/login').reply(200, {
      email: 'guest@example.com',
      avatarUrl: '/img/guest.jpg',
      token: 'session-token',
    });

    const user = await store.dispatch(checkAuthorization()).unwrap();

    expect(user).toEqual({ email: 'guest@example.com', avatarUrl: '/img/guest.jpg' });
    expect(store.getState().user.authorizationStatus).toBe('AUTHENTICATED');
    expect(store.getState().user.profile).toEqual(user);
    expect(localStorage.getItem('six-cities-token')).toBe('session-token');
    expect(mock.history.get[0].url).toBe('/login');
  });

  it('logs in with the supplied credentials and saves the returned token', async () => {
    const credentials = { email: 'guest@example.com', password: 'Password1' };
    mock.onPost('/login', credentials).reply(200, {
      ...credentials,
      avatarUrl: '/img/guest.jpg',
      token: 'login-token',
    });

    const user = await store.dispatch(login(credentials)).unwrap();

    expect(user).toEqual({ email: credentials.email, avatarUrl: '/img/guest.jpg' });
    expect(store.getState().user.authorizationStatus).toBe('AUTHENTICATED');
    expect(localStorage.getItem('six-cities-token')).toBe('login-token');
    expect(mock.history.post[0].url).toBe('/login');
  });

  it('provides a readable error when login fails', async () => {
    mock.onPost('/login').reply(401);

    const result = await store.dispatch(login({ email: 'guest@example.com', password: 'Password1' }));

    expect(login.rejected.match(result)).toBe(true);
    if (login.rejected.match(result)) {
      expect(result.payload).toBe('The email or password is incorrect.');
    }
  });

  it('fetches and adapts favorite offers', async () => {
    mock.onGet('/favorite').reply(200, [SERVER_OFFER_PREVIEW]);

    const offers = await store.dispatch(fetchFavoriteOffers()).unwrap();

    expect(mock.history.get[0].url).toBe('/favorite');
    expect(offers).toEqual([adaptOfferPreview(SERVER_OFFER_PREVIEW)]);
  });

  it('returns a rejected action when fetching favorite offers fails', async () => {
    mock.onGet('/favorite').reply(500);

    const result = await store.dispatch(fetchFavoriteOffers());

    expect(fetchFavoriteOffers.rejected.match(result)).toBe(true);
  });

  it('skips fetching favorites while another favorite request is loading', async () => {
    const preloadedState: State = {
      ...INITIAL_STATE,
      catalog: { ...INITIAL_STATE.catalog, isFavoriteOffersLoading: true },
    };
    store = createStore(apiClient, preloadedState);

    const result = await store.dispatch(fetchFavoriteOffers());

    expect(fetchFavoriteOffers.rejected.match(result)).toBe(true);
    if (fetchFavoriteOffers.rejected.match(result)) {
      expect(result.meta.condition).toBe(true);
    }
    expect(mock.history.get).toHaveLength(0);
  });

  it('updates favorite status through the matching endpoint', async () => {
    mock.onPost('/favorite/1/0').reply(200, SERVER_OFFER_PREVIEW);

    const offer = await store.dispatch(changeFavoriteStatus({ offerId: '1', isFavorite: false })).unwrap();

    expect(mock.history.post[0].url).toBe('/favorite/1/0');
    expect(offer).toEqual(adaptOfferPreview(SERVER_OFFER_PREVIEW));
  });

  it('returns a rejected action when changing favorite status fails', async () => {
    mock.onPost('/favorite/1/1').reply(500);

    const result = await store.dispatch(changeFavoriteStatus({ offerId: '1', isFavorite: true }));

    expect(changeFavoriteStatus.rejected.match(result)).toBe(true);
    if (changeFavoriteStatus.rejected.match(result)) {
      expect(result.payload).toBe('Unable to update saved places. Please try again.');
    }
  });

  it('loads offer details, nearby offers and reviews together', async () => {
    mock.onGet('/offers/1').reply(200, SERVER_OFFER_DETAILS);
    mock.onGet('/offers/1/nearby').reply(200, [SERVER_OFFER_PREVIEW]);
    mock.onGet('/comments/1').reply(200, [SERVER_REVIEW]);

    const data = await store.dispatch(fetchOfferPage('1')).unwrap();

    expect(mock.history.get.map(({ url }) => url).sort()).toEqual([
      '/comments/1',
      '/offers/1',
      '/offers/1/nearby',
    ]);
    expect(data).toEqual({
      offer: adaptOfferDetails(SERVER_OFFER_DETAILS),
      nearbyOffers: [adaptOfferPreview(SERVER_OFFER_PREVIEW)],
      reviews: [REVIEW_FIXTURE],
    });
  });

  it('marks a missing offer as not found', async () => {
    mock.onGet('/offers/missing').reply(404);

    const result = await store.dispatch(fetchOfferPage('missing'));

    expect(fetchOfferPage.rejected.match(result)).toBe(true);
    if (fetchOfferPage.rejected.match(result)) {
      expect(result.payload).toMatchObject({ isNotFound: true });
    }
  });

  it('reports an ordinary offer loading error when a related request fails', async () => {
    mock.onGet('/offers/1').reply(200, SERVER_OFFER_DETAILS);
    mock.onGet('/offers/1/nearby').reply(503);
    mock.onGet('/comments/1').reply(200, [SERVER_REVIEW]);

    const result = await store.dispatch(fetchOfferPage('1'));

    expect(fetchOfferPage.rejected.match(result)).toBe(true);
    if (fetchOfferPage.rejected.match(result)) {
      expect(result.payload).toMatchObject({ isNotFound: false });
      expect(result.payload?.message).toContain('503');
    }
  });

  it('skips a duplicate request for an offer that is already loading', async () => {
    const preloadedState: State = {
      ...INITIAL_STATE,
      offerPage: { ...INITIAL_STATE.offerPage, isLoading: true, requestedOfferId: '1' },
    };
    store = createStore(apiClient, preloadedState);

    const result = await store.dispatch(fetchOfferPage('1'));

    expect(fetchOfferPage.rejected.match(result)).toBe(true);
    if (fetchOfferPage.rejected.match(result)) {
      expect(result.meta.condition).toBe(true);
    }
    expect(mock.history.get).toHaveLength(0);
  });

  it('posts a review and adapts the response', async () => {
    const input = { offerId: '1', comment: SERVER_REVIEW.comment, rating: SERVER_REVIEW.rating };
    mock.onPost('/comments/1', { comment: input.comment, rating: input.rating }).reply(200, SERVER_REVIEW);

    const postedReview = await store.dispatch(postReview(input)).unwrap();

    expect(mock.history.post[0].url).toBe('/comments/1');
    expect(postedReview).toEqual(REVIEW_FIXTURE);
  });

  it('returns a readable rejection when posting a review fails', async () => {
    mock.onPost('/comments/1').reply(500);

    const result = await store.dispatch(postReview({ offerId: '1', comment: 'A review', rating: 4 }));

    expect(postReview.rejected.match(result)).toBe(true);
    if (postReview.rejected.match(result)) {
      expect(result.payload).toContain('500');
    }
  });
});
