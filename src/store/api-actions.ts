import { createAsyncThunk } from '@reduxjs/toolkit';
import { type AxiosInstance } from 'axios';
import { type Offer } from '../types/offer';
import { type ServerOfferPreview } from '../types/server-data';
import { adaptOfferPreview } from '../services/server-data-adapter';

export const fetchOffers = createAsyncThunk<Offer[], void, { extra: AxiosInstance }>(
  'offers/fetchOffers',
  async (_arg, { extra: api }) => {
    const { data } = await api.get<ServerOfferPreview[]>('/offers');
    return data.map(adaptOfferPreview);
  }
);

export const fetchFavoriteOffers = createAsyncThunk<Offer[], void, { extra: AxiosInstance }>(
  'offers/fetchFavoriteOffers',
  async (_arg, { extra: api }) => {
    const { data } = await api.get<ServerOfferPreview[]>('/favorite');
    return data.map(adaptOfferPreview);
  },
  {
    condition: (_arg, { getState }) => {
      const { catalog } = getState() as { catalog: { isFavoriteOffersLoading: boolean } };
      return !catalog.isFavoriteOffersLoading;
    },
  }
);

type ChangeFavoriteStatusPayload = {
  offerId: string;
  isFavorite: boolean;
};

export const changeFavoriteStatus = createAsyncThunk<Offer, ChangeFavoriteStatusPayload, { extra: AxiosInstance }>(
  'offers/changeFavoriteStatus',
  async ({ offerId, isFavorite }, { extra: api }) => {
    const status = Number(isFavorite);
    const { data } = await api.post<ServerOfferPreview>(`/favorite/${offerId}/${status}`);
    return adaptOfferPreview(data);
  }
);
