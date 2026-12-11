import { createAsyncThunk } from '@reduxjs/toolkit';
import axios, { type AxiosInstance } from 'axios';
import { type Offer } from '../types/offer';
import { type ServerOfferPreview } from '../types/server-data';
import { adaptOfferPreview } from '../services/server-data-adapter';

type OffersThunkConfig = {
  extra: AxiosInstance;
  rejectValue: string;
};

const getLoadErrorMessage = (error: unknown, resource: string, operation = 'load'): string => {
  if (axios.isAxiosError(error) && !error.response) {
    return 'Unable to reach the server. Check your connection and try again.';
  }

  return `Unable to ${operation} ${resource}. Please try again.`;
};

export const fetchOffers = createAsyncThunk<Offer[], void, OffersThunkConfig>(
  'offers/fetchOffers',
  async (unusedArgument, { extra: apiClient, rejectWithValue }) => {
    void unusedArgument;
    try {
      const { data } = await apiClient.get<ServerOfferPreview[]>('/offers');
      return data.map(adaptOfferPreview);
    } catch (error) {
      return rejectWithValue(getLoadErrorMessage(error, 'offers'));
    }
  }
);

export const fetchFavoriteOffers = createAsyncThunk<Offer[], void, OffersThunkConfig>(
  'offers/fetchFavoriteOffers',
  async (unusedArgument, { extra: apiClient, rejectWithValue }) => {
    void unusedArgument;
    try {
      const { data } = await apiClient.get<ServerOfferPreview[]>('/favorite');
      return data.map(adaptOfferPreview);
    } catch (error) {
      return rejectWithValue(getLoadErrorMessage(error, 'saved places'));
    }
  },
  {
    condition: (unusedArgument, { getState }) => {
      void unusedArgument;
      const { catalog } = getState() as { catalog: { isFavoriteOffersLoading: boolean } };
      return !catalog.isFavoriteOffersLoading;
    },
  }
);

type ChangeFavoriteStatusPayload = {
  offerId: string;
  isFavorite: boolean;
};

export const changeFavoriteStatus = createAsyncThunk<Offer, ChangeFavoriteStatusPayload, OffersThunkConfig>(
  'offers/changeFavoriteStatus',
  async ({ offerId, isFavorite }, { extra: apiClient, rejectWithValue }) => {
    try {
      const status = Number(isFavorite);
      const { data } = await apiClient.post<ServerOfferPreview>(`/favorite/${offerId}/${status}`);
      return adaptOfferPreview(data);
    } catch (error) {
      return rejectWithValue(getLoadErrorMessage(error, 'saved places', 'update'));
    }
  }
);
