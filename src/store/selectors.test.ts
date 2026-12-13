import { describe, expect, it } from 'vitest';
import { INITIAL_STATE, type State } from './reducer';
import { selectFavoriteCount } from './selectors';
import { makeOffer } from '../tests/fixtures';

describe('selectFavoriteCount', () => {
  it('derives the count from the catalog before favorites are loaded', () => {
    const state: State = {
      ...INITIAL_STATE,
      catalog: {
        ...INITIAL_STATE.catalog,
        offers: [
          makeOffer({ offerId: 'favorite-1', isFavorite: true }),
          makeOffer({ offerId: 'ordinary-1', isFavorite: false }),
          makeOffer({ offerId: 'favorite-2', isFavorite: true }),
        ],
      },
    };

    expect(selectFavoriteCount(state)).toBe(2);
  });

  it('derives the count from the loaded server favorites', () => {
    const state: State = {
      ...INITIAL_STATE,
      catalog: {
        ...INITIAL_STATE.catalog,
        offers: [makeOffer({ offerId: 'catalog-favorite', isFavorite: true })],
        favoriteOffers: [
          makeOffer({ offerId: 'favorite-1', isFavorite: true }),
          makeOffer({ offerId: 'favorite-2', isFavorite: true }),
        ],
        isFavoriteOffersLoaded: true,
      },
    };

    expect(selectFavoriteCount(state)).toBe(2);
  });
});
