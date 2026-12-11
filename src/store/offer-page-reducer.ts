import { createReducer } from '@reduxjs/toolkit';
import { changeFavoriteStatus } from './api-actions';
import { fetchOfferPage, postReview } from './offer-page-actions';
import { type OfferPageState } from '../types/offer-page';

export const INITIAL_OFFER_PAGE_STATE: OfferPageState = {
  data: null,
  isLoading: false,
  isNotFound: false,
  loadingError: null,
  requestedOfferId: null,
  requestId: null,
  submittingCommentOfferId: null,
  commentError: null,
};

const offerPageReducer = createReducer(INITIAL_OFFER_PAGE_STATE, (builder) => {
  builder
    .addCase(fetchOfferPage.pending, (state, action) => {
      state.data = null;
      state.isLoading = true;
      state.isNotFound = false;
      state.loadingError = null;
      state.requestedOfferId = action.meta.arg;
      state.requestId = action.meta.requestId;
      state.commentError = null;
    })
    .addCase(fetchOfferPage.fulfilled, (state, action) => {
      if (state.requestId !== action.meta.requestId) {
        return;
      }

      state.data = action.payload;
      state.isLoading = false;
    })
    .addCase(fetchOfferPage.rejected, (state, action) => {
      if (state.requestId !== action.meta.requestId) {
        return;
      }

      state.isLoading = false;
      state.isNotFound = action.payload?.isNotFound ?? false;
      state.loadingError = action.payload?.isNotFound ? null : action.payload?.message ?? action.error.message ?? 'Request failed';
    })
    .addCase(postReview.pending, (state, action) => {
      state.submittingCommentOfferId = action.meta.arg.offerId;
      state.commentError = null;
    })
    .addCase(postReview.fulfilled, (state, action) => {
      if (state.data?.offer.offerId === action.meta.arg.offerId) {
        state.data.reviews.unshift(action.payload);
      }

      if (state.submittingCommentOfferId === action.meta.arg.offerId) {
        state.submittingCommentOfferId = null;
      }
    })
    .addCase(postReview.rejected, (state, action) => {
      if (state.submittingCommentOfferId === action.meta.arg.offerId) {
        state.submittingCommentOfferId = null;
      }

      state.commentError = {
        offerId: action.meta.arg.offerId,
        message: action.payload ?? action.error.message ?? 'Unable to submit comment',
      };
    })
    .addCase(changeFavoriteStatus.fulfilled, (state, action) => {
      const updatedOffer = action.payload;

      if (state.data?.offer.offerId === updatedOffer.offerId) {
        state.data.offer.isFavorite = updatedOffer.isFavorite;
      }

      const nearbyOffer = state.data?.nearbyOffers.find((offer) => offer.offerId === updatedOffer.offerId);
      if (nearbyOffer) {
        nearbyOffer.isFavorite = updatedOffer.isFavorite;
      }
    });
});

export default offerPageReducer;
