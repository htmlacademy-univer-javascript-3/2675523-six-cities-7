import { createReducer } from '@reduxjs/toolkit';
import { changeActiveOffer, changeCity, changeSortType } from './action';
import { changeFavoriteStatus, fetchFavoriteOffers, fetchOffers } from './api-actions';
import { type Offer } from '../types/offer';
import { type SortType } from '../types/sort-type';

export type OffersState = {
  city: string;
  offers: Offer[];
  isOffersLoading: boolean;
  favoriteOffers: Offer[];
  isFavoriteOffersLoading: boolean;
  isFavoriteOffersLoaded: boolean;
  pendingFavoriteOfferIds: string[];
  sortType: SortType;
  activeOfferId: string | null;
};

export const initialOffersState: OffersState = {
  city: 'Paris',
  offers: [],
  isOffersLoading: false,
  favoriteOffers: [],
  isFavoriteOffersLoading: false,
  isFavoriteOffersLoaded: false,
  pendingFavoriteOfferIds: [],
  sortType: 'Popular',
  activeOfferId: null,
};

const offersReducer = createReducer(initialOffersState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
      state.activeOfferId = null;
    })
    .addCase(fetchOffers.pending, (state) => {
      state.isOffersLoading = true;
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      state.offers = action.payload;
      state.isOffersLoading = false;
    })
    .addCase(fetchOffers.rejected, (state) => {
      state.isOffersLoading = false;
    })
    .addCase(fetchFavoriteOffers.pending, (state) => {
      state.isFavoriteOffersLoading = true;
    })
    .addCase(fetchFavoriteOffers.fulfilled, (state, action) => {
      state.favoriteOffers = action.payload;
      state.isFavoriteOffersLoading = false;
      state.isFavoriteOffersLoaded = true;
    })
    .addCase(fetchFavoriteOffers.rejected, (state) => {
      state.isFavoriteOffersLoading = false;
    })
    .addCase(changeFavoriteStatus.pending, (state, action) => {
      if (!state.pendingFavoriteOfferIds.includes(action.meta.arg.offerId)) {
        state.pendingFavoriteOfferIds.push(action.meta.arg.offerId);
      }
    })
    .addCase(changeFavoriteStatus.fulfilled, (state, action) => {
      const updatedOffer = action.payload;
      const offerIndex = state.offers.findIndex((offer) => offer.id === updatedOffer.id);

      if (offerIndex !== -1) {
        state.offers[offerIndex] = updatedOffer;
      }

      if (state.isFavoriteOffersLoaded) {
        const favoriteIndex = state.favoriteOffers.findIndex((offer) => offer.id === updatedOffer.id);

        if (updatedOffer.isFavorite && favoriteIndex === -1) {
          state.favoriteOffers.unshift(updatedOffer);
        } else if (updatedOffer.isFavorite) {
          state.favoriteOffers[favoriteIndex] = updatedOffer;
        } else if (favoriteIndex !== -1) {
          state.favoriteOffers.splice(favoriteIndex, 1);
        }
      }

      state.pendingFavoriteOfferIds = state.pendingFavoriteOfferIds.filter((id) => id !== updatedOffer.id);
    })
    .addCase(changeFavoriteStatus.rejected, (state, action) => {
      state.pendingFavoriteOfferIds = state.pendingFavoriteOfferIds.filter((id) => id !== action.meta.arg.offerId);
    })
    .addCase(changeSortType, (state, action) => {
      state.sortType = action.payload;
    })
    .addCase(changeActiveOffer, (state, action) => {
      state.activeOfferId = action.payload;
    });
});

export default offersReducer;
