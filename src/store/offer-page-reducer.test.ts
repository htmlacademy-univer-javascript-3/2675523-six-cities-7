import { describe, expect, it } from 'vitest';
import { changeFavoriteStatus } from './api-actions';
import { fetchOfferPage, postReview } from './offer-page-actions';
import offerPageReducer, { INITIAL_OFFER_PAGE_STATE } from './offer-page-reducer';
import { adaptOfferDetails, adaptOfferPreview } from '../services/server-data-adapter';
import { makeOffer, REVIEW_FIXTURE, SERVER_OFFER_DETAILS, SERVER_OFFER_PREVIEW } from '../tests/fixtures';

const PAGE_DATA = {
  offer: adaptOfferDetails(SERVER_OFFER_DETAILS),
  nearbyOffers: [adaptOfferPreview(SERVER_OFFER_PREVIEW)],
  reviews: [REVIEW_FIXTURE],
};

const REVIEW_COMMENT = { offerId: '1', comment: 'A comfortable place for our holiday.', rating: 5 };

describe('offerPageReducer', () => {
  it('returns the initial state', () => {
    expect(offerPageReducer(undefined, { type: 'unknown' })).toEqual(INITIAL_OFFER_PAGE_STATE);
  });

  it('starts loading a requested offer and clears previous page errors', () => {
    const state = {
      ...INITIAL_OFFER_PAGE_STATE,
      data: PAGE_DATA,
      loadingError: 'Previous error',
      isNotFound: true,
      commentError: { offerId: '1', message: 'Previous comment error' },
    };
    const next = offerPageReducer(state, fetchOfferPage.pending('request-1', '1'));

    expect(next).toMatchObject({
      data: null,
      isLoading: true,
      isNotFound: false,
      loadingError: null,
      requestedOfferId: '1',
      requestId: 'request-1',
      commentError: null,
    });
  });

  it('stores the current offer page response', () => {
    const pending = offerPageReducer(INITIAL_OFFER_PAGE_STATE, fetchOfferPage.pending('request-1', '1'));
    const next = offerPageReducer(pending, fetchOfferPage.fulfilled(PAGE_DATA, 'request-1', '1'));

    expect(next.data).toEqual(PAGE_DATA);
    expect(next.isLoading).toBe(false);
  });

  it('ignores responses from an outdated offer request', () => {
    const pending = offerPageReducer(INITIAL_OFFER_PAGE_STATE, fetchOfferPage.pending('request-2', '2'));
    const next = offerPageReducer(pending, fetchOfferPage.fulfilled(PAGE_DATA, 'request-1', '1'));

    expect(next).toEqual(pending);
  });

  it('stores not-found and request errors for the current offer request', () => {
    const pending = offerPageReducer(INITIAL_OFFER_PAGE_STATE, fetchOfferPage.pending('request-1', 'missing'));
    const notFound = offerPageReducer(pending, fetchOfferPage.rejected(new Error('Not found'), 'request-1', 'missing', {
      isNotFound: true,
      message: 'Not found',
    }));
    expect(notFound.isLoading).toBe(false);
    expect(notFound.isNotFound).toBe(true);
    expect(notFound.loadingError).toBeNull();

    const failed = offerPageReducer(pending, fetchOfferPage.rejected(new Error('Network error'), 'request-1', 'missing', {
      isNotFound: false,
      message: 'Network error',
    }));
    expect(failed.isLoading).toBe(false);
    expect(failed.isNotFound).toBe(false);
    expect(failed.loadingError).toBe('Network error');
  });

  it('tracks comment submission and prepends a review to its offer', () => {
    const state = { ...INITIAL_OFFER_PAGE_STATE, data: PAGE_DATA };
    const pending = offerPageReducer(state, postReview.pending('request-1', REVIEW_COMMENT));
    expect(pending.submittingCommentOfferId).toBe('1');
    expect(pending.commentError).toBeNull();

    const next = offerPageReducer(pending, postReview.fulfilled(REVIEW_FIXTURE, 'request-1', REVIEW_COMMENT));
    expect(next.data?.reviews[0]).toEqual(REVIEW_FIXTURE);
    expect(next.submittingCommentOfferId).toBeNull();
  });

  it('stores a comment error and clears its submitting offer id', () => {
    const pending = offerPageReducer(INITIAL_OFFER_PAGE_STATE, postReview.pending('request-1', REVIEW_COMMENT));
    const next = offerPageReducer(pending, postReview.rejected(new Error('Request failed'), 'request-1', REVIEW_COMMENT, 'Unable to submit comment'));

    expect(next.submittingCommentOfferId).toBeNull();
    expect(next.commentError).toEqual({ offerId: '1', message: 'Unable to submit comment' });
  });

  it('updates the offer and nearby offer favorite status', () => {
    const state = {
      ...INITIAL_OFFER_PAGE_STATE,
      data: {
        ...PAGE_DATA,
        offer: { ...PAGE_DATA.offer, offerId: 'offer-1' },
        nearbyOffers: [makeOffer()],
      },
    };
    const updated = makeOffer({ isFavorite: true });
    const next = offerPageReducer(state, changeFavoriteStatus.fulfilled(updated, 'request-1', {
      offerId: updated.offerId,
      isFavorite: true,
    }));

    expect(next.data?.offer.isFavorite).toBe(true);
    expect(next.data?.nearbyOffers[0].isFavorite).toBe(true);
  });
});
