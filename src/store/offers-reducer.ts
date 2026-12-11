import { createReducer } from '@reduxjs/toolkit';
import { changeActiveOffer, changeCity, changeSortType } from './action';
import { changeFavoriteStatus, fetchFavoriteOffers, fetchOffers } from './api-actions';
import { type Offer } from '../types/offer';
import { type SortType } from '../types/sort-type';
import { NOT_FOUND_INDEX } from '../constants';

export type OffersState = {
  city: string;
  offers: Offer[];
  isOffersLoading: boolean;
  offersError: string | null;
  favoriteOffers: Offer[];
  isFavoriteOffersLoading: boolean;
  isFavoriteOffersLoaded: boolean;
  favoriteOffersError: string | null;
  favoriteStatusError: {
    offerId: string;
    message: string;
  } | null;
  pendingFavoriteOfferIds: string[];
  sortType: SortType;
  activeOfferId: string | null;
};

export const INITIAL_OFFERS_STATE: OffersState = {
  city: 'Paris',
  offers: [],
  isOffersLoading: false,
  offersError: null,
  favoriteOffers: [],
  isFavoriteOffersLoading: false,
  isFavoriteOffersLoaded: false,
  favoriteOffersError: null,
  favoriteStatusError: null,
  pendingFavoriteOfferIds: [],
  sortType: 'Popular',
  activeOfferId: null,
};

const offersReducer = createReducer(INITIAL_OFFERS_STATE, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
      state.activeOfferId = null;
    })
    .addCase(fetchOffers.pending, (state) => {
      state.isOffersLoading = true;
      state.offersError = null;
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      state.offers = action.payload;
      state.isOffersLoading = false;
      state.offersError = null;
    })
    .addCase(fetchOffers.rejected, (state, action) => {
      state.isOffersLoading = false;
      state.offersError = action.payload ?? action.error.message ?? 'Unable to load offers';
    })
    .addCase(fetchFavoriteOffers.pending, (state) => {
      state.isFavoriteOffersLoading = true;
      state.favoriteOffersError = null;
    })
    .addCase(fetchFavoriteOffers.fulfilled, (state, action) => {
      state.favoriteOffers = action.payload;
      state.isFavoriteOffersLoading = false;
      state.isFavoriteOffersLoaded = true;
      state.favoriteOffersError = null;
    })
    .addCase(fetchFavoriteOffers.rejected, (state, action) => {
      state.isFavoriteOffersLoading = false;
      state.favoriteOffersError = action.payload ?? action.error.message ?? 'Unable to load saved places';
    })
    .addCase(changeFavoriteStatus.pending, (state, action) => {
      state.favoriteStatusError = null;
      if (!state.pendingFavoriteOfferIds.includes(action.meta.arg.offerId)) {
        state.pendingFavoriteOfferIds.push(action.meta.arg.offerId);
      }
    })
    .addCase(changeFavoriteStatus.fulfilled, (state, action) => {
      const updatedOffer = action.payload;
      const offerIndex = state.offers.findIndex((offer) => offer.offerId === updatedOffer.offerId);

      if (offerIndex !== NOT_FOUND_INDEX) {
        state.offers[offerIndex] = updatedOffer;
      }

      const favoriteIndex = state.favoriteOffers.findIndex((offer) => offer.offerId === updatedOffer.offerId);

      if (updatedOffer.isFavorite && favoriteIndex === NOT_FOUND_INDEX) {
        state.favoriteOffers.unshift(updatedOffer);
      } else if (updatedOffer.isFavorite) {
        state.favoriteOffers[favoriteIndex] = updatedOffer;
      } else if (favoriteIndex !== NOT_FOUND_INDEX) {
        state.favoriteOffers.splice(favoriteIndex, 1);
      }

      state.pendingFavoriteOfferIds = state.pendingFavoriteOfferIds.filter((offerId) => offerId !== updatedOffer.offerId);
      state.favoriteStatusError = null;
    })
    .addCase(changeFavoriteStatus.rejected, (state, action) => {
      state.pendingFavoriteOfferIds = state.pendingFavoriteOfferIds.filter((id) => id !== action.meta.arg.offerId);
      state.favoriteStatusError = {
        offerId: action.meta.arg.offerId,
        message: action.payload ?? action.error.message ?? 'Unable to update saved places',
      };
    })
    .addCase(changeSortType, (state, action) => {
      state.sortType = action.payload;
    })
    .addCase(changeActiveOffer, (state, action) => {
      state.activeOfferId = action.payload;
    });
});

export default offersReducer;
