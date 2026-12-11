import { createSelector } from '@reduxjs/toolkit';
import { type RootState } from './index';
import sortOffers from '../utils/sort-offers';

export const selectCityOffers = createSelector(
  [
    (state: RootState) => state.catalog.offers,
    (state: RootState) => state.catalog.city,
  ],
  (offers, city) => offers.filter((offer) => offer.city === city)
);

export const selectSortedCityOffers = createSelector(
  [
    selectCityOffers,
    (state: RootState) => state.catalog.sortType,
  ],
  sortOffers
);

export const selectFavoriteOffers = (state: RootState) => state.catalog.favoriteOffers;

export const selectFavoriteCount = createSelector(
  [
    (state: RootState) => state.catalog.offers,
    (state: RootState) => state.catalog.favoriteOffers,
    (state: RootState) => state.catalog.isFavoriteOffersLoaded,
  ],
  (offers, favoriteOffers, isFavoriteOffersLoaded) => (
    isFavoriteOffersLoaded
      ? favoriteOffers.length
      : offers.filter((offer) => offer.isFavorite).length
  )
);
