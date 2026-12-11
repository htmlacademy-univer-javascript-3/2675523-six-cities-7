import { createAsyncThunk } from '@reduxjs/toolkit';
import axios, { type AxiosInstance } from 'axios';
import { type OfferPageData, type OfferPageState } from '../types/offer-page';
import { type ServerOfferDetails, type ServerOfferPreview, type ServerReview } from '../types/server-data';
import { adaptOfferDetails, adaptOfferPreview, adaptReview } from '../services/server-data-adapter';
import { type Review } from '../types/review';
import { NETWORK_ERROR_STATUS_CODE, NOT_FOUND_STATUS_CODE } from '../constants';

type ThunkConfig = {
  extra: AxiosInstance;
  rejectValue: {
    isNotFound: boolean;
    message: string;
  };
};

type NewReview = {
  offerId: string;
  comment: string;
  rating: number;
};

const getErrorMessage = (error: unknown): { status: number; message: string } => {
  if (axios.isAxiosError(error)) {
    return {
      status: error.response?.status ?? NETWORK_ERROR_STATUS_CODE,
      message: error.message,
    };
  }

  return {
    status: NETWORK_ERROR_STATUS_CODE,
    message: 'Request failed',
  };
};

export const fetchOfferPage = createAsyncThunk<OfferPageData, string, ThunkConfig>(
  'offerPage/fetchData',
  async (offerId, { extra: apiClient, rejectWithValue }) => {
    let offerExists = false;

    try {
      const { data: serverOffer } = await apiClient.get<ServerOfferDetails>(`/offers/${offerId}`);
      offerExists = true;
      const [nearbyResponse, reviewsResponse] = await Promise.all([
        apiClient.get<ServerOfferPreview[]>(`/offers/${offerId}/nearby`),
        apiClient.get<ServerReview[]>(`/comments/${offerId}`),
      ]);

      return {
        offer: adaptOfferDetails(serverOffer),
        nearbyOffers: nearbyResponse.data.map(adaptOfferPreview),
        reviews: reviewsResponse.data.map(adaptReview),
      };
    } catch (error) {
      const requestError = getErrorMessage(error);
      return rejectWithValue({
        isNotFound: !offerExists && requestError.status === NOT_FOUND_STATUS_CODE,
        message: requestError.message,
      });
    }
  },
  {
    condition: (offerId, { getState }) => {
      const { offerPage } = getState() as { offerPage: Pick<OfferPageState, 'isLoading' | 'requestedOfferId'> };
      return !(offerPage.isLoading && offerPage.requestedOfferId === offerId);
    },
  }
);

type PostReviewThunkConfig = {
  extra: AxiosInstance;
  rejectValue: string;
};

export const postReview = createAsyncThunk<Review, NewReview, PostReviewThunkConfig>(
  'offerPage/postReview',
  async ({ offerId, comment, rating }, { extra: apiClient, rejectWithValue }) => {
    try {
      const { data } = await apiClient.post<ServerReview>(`/comments/${offerId}`, { comment, rating });
      return adaptReview(data);
    } catch (error) {
      const { message } = getErrorMessage(error);
      return rejectWithValue(message);
    }
  }
);
