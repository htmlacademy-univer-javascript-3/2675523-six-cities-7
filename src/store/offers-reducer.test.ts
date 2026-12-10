import { describe, expect, it } from 'vitest';
import { changeActiveOffer, changeCity, changeSortType } from './action';
import { changeFavoriteStatus, fetchFavoriteOffers, fetchOffers } from './api-actions';
import offersReducer, { initialOffersState } from './offers-reducer';
import { makeOffer } from '../tests/fixtures';

describe('offersReducer', () => {
  it('returns the initial state', () => {
    expect(offersReducer(undefined, { type: 'unknown' })).toEqual(initialOffersState);
  });

  it('changes the city and clears the active offer', () => {
    const state = { ...initialOffersState, activeOfferId: 'offer-1' };

    expect(offersReducer(state, changeCity('Paris'))).toMatchObject({
      city: 'Paris',
      activeOfferId: null,
    });
  });

  it('tracks loading and stores offers', () => {
    const loading = offersReducer(initialOffersState, fetchOffers.pending('request-1', undefined));
    expect(loading.isOffersLoading).toBe(true);

    const loaded = offersReducer(loading, fetchOffers.fulfilled([makeOffer()], 'request-1', undefined));
    expect(loaded.isOffersLoading).toBe(false);
    expect(loaded.offers).toEqual([makeOffer()]);

    expect(offersReducer(loading, fetchOffers.rejected({ message: 'Failed' }, 'request-1', undefined)).isOffersLoading).toBe(false);
  });

  it('tracks loading and stores favorite offers', () => {
    const loading = offersReducer(initialOffersState, fetchFavoriteOffers.pending('request-1', undefined));
    expect(loading.isFavoriteOffersLoading).toBe(true);

    const loaded = offersReducer(loading, fetchFavoriteOffers.fulfilled([makeOffer({ isFavorite: true })], 'request-1', undefined));
    expect(loaded.isFavoriteOffersLoading).toBe(false);
    expect(loaded.isFavoriteOffersLoaded).toBe(true);
    expect(loaded.favoriteOffers).toEqual([makeOffer({ isFavorite: true })]);

    const failed = offersReducer(loading, fetchFavoriteOffers.rejected({ message: 'Failed' }, 'request-1', undefined));
    expect(failed.isFavoriteOffersLoading).toBe(false);
    expect(failed.isFavoriteOffersLoaded).toBe(false);
  });

  it('keeps a favorite request id unique while it is pending', () => {
    const state = offersReducer(initialOffersState, changeFavoriteStatus.pending('request-1', {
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
      ...initialOffersState,
      offers: [currentOffer],
      favoriteOffers: [],
      isFavoriteOffersLoaded: true,
      pendingFavoriteOfferIds: [currentOffer.id],
    };
    const favoritedOffer = makeOffer({ isFavorite: true });
    const added = offersReducer(state, changeFavoriteStatus.fulfilled(favoritedOffer, 'request-1', {
      offerId: currentOffer.id,
      isFavorite: true,
    }));

    expect(added.offers).toEqual([favoritedOffer]);
    expect(added.favoriteOffers).toEqual([favoritedOffer]);
    expect(added.pendingFavoriteOfferIds).toEqual([]);

    const unfavoritedOffer = makeOffer({ isFavorite: false });
    const removed = offersReducer(added, changeFavoriteStatus.fulfilled(unfavoritedOffer, 'request-2', {
      offerId: currentOffer.id,
      isFavorite: false,
    }));
    expect(removed.favoriteOffers).toEqual([]);
  });

  it('clears the pending favorite id when the request fails', () => {
    const state = { ...initialOffersState, pendingFavoriteOfferIds: ['offer-1'] };
    const failed = offersReducer(state, changeFavoriteStatus.rejected({ message: 'Failed' }, 'request-1', {
      offerId: 'offer-1',
      isFavorite: true,
    }));

    expect(failed.pendingFavoriteOfferIds).toEqual([]);
  });

  it('changes the sort type and active offer', () => {
    const sorted = offersReducer(initialOffersState, changeSortType('Price: low to high'));
    expect(sorted.sortType).toBe('Price: low to high');

    expect(offersReducer(sorted, changeActiveOffer('offer-1')).activeOfferId).toBe('offer-1');
    expect(offersReducer(sorted, changeActiveOffer(null)).activeOfferId).toBeNull();
  });
});
