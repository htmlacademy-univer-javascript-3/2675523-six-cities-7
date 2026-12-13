import { describe, expect, it } from 'vitest';
import { changeActiveOffer, changeCity, changeSortType } from './action';
import { changeFavoriteStatus, fetchFavoriteOffers, fetchOffers } from './api-actions';
import offersReducer, { INITIAL_OFFERS_STATE } from './offers-reducer';
import { makeOffer } from '../tests/fixtures';

describe('offersReducer', () => {
  it('returns the initial state', () => {
    expect(offersReducer(undefined, { type: 'unknown' })).toEqual(INITIAL_OFFERS_STATE);
  });

  it('changes the city and clears the active offer', () => {
    const state = { ...INITIAL_OFFERS_STATE, activeOfferId: 'offer-1' };

    expect(offersReducer(state, changeCity('Paris'))).toMatchObject({
      city: 'Paris',
      activeOfferId: null,
    });
  });

  it('tracks loading and stores offers', () => {
    const loading = offersReducer(INITIAL_OFFERS_STATE, fetchOffers.pending('request-1', undefined));
    expect(loading.isOffersLoading).toBe(true);

    const loaded = offersReducer(loading, fetchOffers.fulfilled([makeOffer()], 'request-1', undefined));
    expect(loaded.isOffersLoading).toBe(false);
    expect(loaded.offers).toEqual([makeOffer()]);

    expect(offersReducer(loading, fetchOffers.rejected(new Error('Failed'), 'request-1', undefined)).isOffersLoading).toBe(false);
  });

  it('sets the initial favorite count from the loaded catalog', () => {
    const loaded = offersReducer(INITIAL_OFFERS_STATE, fetchOffers.fulfilled([
      makeOffer({ offerId: 'favorite-1', isFavorite: true }),
      makeOffer({ offerId: 'ordinary-1', isFavorite: false }),
    ], 'request-1', undefined));

    expect(loaded.offersError).toBeNull();
  });

  it('tracks loading and stores favorite offers', () => {
    const loading = offersReducer(INITIAL_OFFERS_STATE, fetchFavoriteOffers.pending('request-1', undefined));
    expect(loading.isFavoriteOffersLoading).toBe(true);

    const loaded = offersReducer(loading, fetchFavoriteOffers.fulfilled([makeOffer({ isFavorite: true })], 'request-1', undefined));
    expect(loaded.isFavoriteOffersLoading).toBe(false);
    expect(loaded.isFavoriteOffersLoaded).toBe(true);
    expect(loaded.favoriteOffers).toEqual([makeOffer({ isFavorite: true })]);
    expect(loaded.favoriteOffersError).toBeNull();

    const failed = offersReducer(loading, fetchFavoriteOffers.rejected(new Error('Failed'), 'request-1', undefined));
    expect(failed.isFavoriteOffersLoading).toBe(false);
    expect(failed.isFavoriteOffersLoaded).toBe(false);
  });

  it('keeps a favorite request id unique while it is pending', () => {
    const state = offersReducer(INITIAL_OFFERS_STATE, changeFavoriteStatus.pending('request-1', {
      offerId: 'offer-1',
      isFavorite: true,
    }));
    const repeated = offersReducer(state, changeFavoriteStatus.pending('request-2', {
      offerId: 'offer-1',
      isFavorite: false,
    }));

    expect(repeated.pendingFavoriteOfferIds).toEqual(['offer-1']);
  });

  it('updates catalog and loaded favorites after a favorite status change', () => {
    const currentOffer = makeOffer();
    const state = {
      ...INITIAL_OFFERS_STATE,
      offers: [currentOffer],
      favoriteOffers: [],
      isFavoriteOffersLoaded: true,
      pendingFavoriteOfferIds: [currentOffer.offerId],
    };
    const favoritedOffer = makeOffer({ isFavorite: true });
    const added = offersReducer(state, changeFavoriteStatus.fulfilled(favoritedOffer, 'request-1', {
      offerId: currentOffer.offerId,
      isFavorite: true,
    }));

    expect(added.offers).toEqual([favoritedOffer]);
    expect(added.favoriteOffers).toEqual([favoritedOffer]);
    expect(added.pendingFavoriteOfferIds).toEqual([]);

    const unfavoritedOffer = makeOffer({ isFavorite: false });
    const removed = offersReducer(added, changeFavoriteStatus.fulfilled(unfavoritedOffer, 'request-2', {
      offerId: currentOffer.offerId,
      isFavorite: false,
    }));
    expect(removed.favoriteOffers).toEqual([]);
  });

  it('clears the pending favorite id when the request fails', () => {
    const state = { ...INITIAL_OFFERS_STATE, pendingFavoriteOfferIds: ['offer-1'] };
    const failed = offersReducer(state, changeFavoriteStatus.rejected(new Error('Failed'), 'request-1', {
      offerId: 'offer-1',
      isFavorite: true,
    }));

    expect(failed.pendingFavoriteOfferIds).toEqual([]);
  });

  it('changes the sort type and active offer', () => {
    const sorted = offersReducer(INITIAL_OFFERS_STATE, changeSortType('Price: low to high'));
    expect(sorted.sortType).toBe('Price: low to high');

    expect(offersReducer(sorted, changeActiveOffer('offer-1')).activeOfferId).toBe('offer-1');
    expect(offersReducer(sorted, changeActiveOffer(null)).activeOfferId).toBeNull();
  });
});
