import axios, { type AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { configureStore } from '@reduxjs/toolkit';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { adaptOfferDetails, adaptOfferPreview } from '../services/server-data-adapter';
import { initialState, type State } from './reducer';
import reducer from './reducer';
import { changeFavoriteStatus, fetchFavoriteOffers, fetchOffers } from './api-actions';
import { fetchOfferPage, postReview } from './offer-page-actions';
import { review, serverOfferDetails, serverOfferPreview, serverReview } from '../tests/fixtures';

const createStore = (api: AxiosInstance, preloadedState: State = initialState) => configureStore({
  reducer,
  preloadedState,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({
    thunk: { extraArgument: api },
  }),
});

describe('async actions', () => {
  let api: AxiosInstance;
  let mock: MockAdapter;
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    api = axios.create();
    mock = new MockAdapter(api);
    store = createStore(api);
  });

  afterEach(() => {
    mock.restore();
  });

  it('fetches and adapts offers from the catalog endpoint', async () => {
    mock.onGet('/offers').reply(200, [serverOfferPreview]);

    const offers = await store.dispatch(fetchOffers()).unwrap();

    expect(mock.history.get[0].url).toBe('/offers');
    expect(offers).toEqual([adaptOfferPreview(serverOfferPreview)]);
  });

  it('returns a rejected action when fetching offers fails', async () => {
    mock.onGet('/offers').reply(500);

    const result = await store.dispatch(fetchOffers());

    expect(fetchOffers.rejected.match(result)).toBe(true);
    expect(mock.history.get).toHaveLength(1);
  });

  it('fetches and adapts favorite offers', async () => {
    mock.onGet('/favorite').reply(200, [serverOfferPreview]);

    const offers = await store.dispatch(fetchFavoriteOffers()).unwrap();

    expect(mock.history.get[0].url).toBe('/favorite');
    expect(offers).toEqual([adaptOfferPreview(serverOfferPreview)]);
  });

  it('returns a rejected action when fetching favorite offers fails', async () => {
    mock.onGet('/favorite').reply(500);

    const result = await store.dispatch(fetchFavoriteOffers());

    expect(fetchFavoriteOffers.rejected.match(result)).toBe(true);
  });

  it('skips fetching favorites while another favorite request is loading', async () => {
    const preloadedState: State = {
      ...initialState,
      catalog: { ...initialState.catalog, isFavoriteOffersLoading: true },
    };
    store = createStore(api, preloadedState);

    const result = await store.dispatch(fetchFavoriteOffers());

    expect(fetchFavoriteOffers.rejected.match(result)).toBe(true);
    if (fetchFavoriteOffers.rejected.match(result)) {
      expect(result.meta.condition).toBe(true);
    }
    expect(mock.history.get).toHaveLength(0);
  });

  it('updates favorite status through the matching endpoint', async () => {
    mock.onPost('/favorite/1/0').reply(200, serverOfferPreview);

    const offer = await store.dispatch(changeFavoriteStatus({ offerId: '1', isFavorite: false })).unwrap();

    expect(mock.history.post[0].url).toBe('/favorite/1/0');
    expect(offer).toEqual(adaptOfferPreview(serverOfferPreview));
  });

  it('returns a rejected action when changing favorite status fails', async () => {
    mock.onPost('/favorite/1/1').reply(500);

    const result = await store.dispatch(changeFavoriteStatus({ offerId: '1', isFavorite: true }));

    expect(changeFavoriteStatus.rejected.match(result)).toBe(true);
  });

  it('loads offer details, nearby offers and reviews together', async () => {
    mock.onGet('/offers/1').reply(200, serverOfferDetails);
    mock.onGet('/offers/1/nearby').reply(200, [serverOfferPreview]);
    mock.onGet('/comments/1').reply(200, [serverReview]);

    const data = await store.dispatch(fetchOfferPage('1')).unwrap();

    expect(mock.history.get.map(({ url }) => url).sort()).toEqual([
      '/comments/1',
      '/offers/1',
      '/offers/1/nearby',
    ]);
    expect(data).toEqual({
      offer: adaptOfferDetails(serverOfferDetails),
      nearbyOffers: [adaptOfferPreview(serverOfferPreview)],
      reviews: [review],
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
    mock.onGet('/offers/1').reply(200, serverOfferDetails);
    mock.onGet('/offers/1/nearby').reply(503);
    mock.onGet('/comments/1').reply(200, [serverReview]);

    const result = await store.dispatch(fetchOfferPage('1'));

    expect(fetchOfferPage.rejected.match(result)).toBe(true);
    if (fetchOfferPage.rejected.match(result)) {
      expect(result.payload).toMatchObject({ isNotFound: false });
      expect(result.payload?.message).toContain('503');
    }
  });

  it('skips a duplicate request for an offer that is already loading', async () => {
    const preloadedState: State = {
      ...initialState,
      offerPage: { ...initialState.offerPage, isLoading: true, requestedOfferId: '1' },
    };
    store = createStore(api, preloadedState);

    const result = await store.dispatch(fetchOfferPage('1'));

    expect(fetchOfferPage.rejected.match(result)).toBe(true);
    if (fetchOfferPage.rejected.match(result)) {
      expect(result.meta.condition).toBe(true);
    }
    expect(mock.history.get).toHaveLength(0);
  });

  it('posts a review and adapts the response', async () => {
    const input = { offerId: '1', comment: serverReview.comment, rating: serverReview.rating };
    mock.onPost('/comments/1', { comment: input.comment, rating: input.rating }).reply(200, serverReview);

    const postedReview = await store.dispatch(postReview(input)).unwrap();

    expect(mock.history.post[0].url).toBe('/comments/1');
    expect(postedReview).toEqual(review);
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
