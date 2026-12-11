import { type Offer, type OfferDetails } from '../types/offer';
import { type ServerOfferDetails, type ServerOfferPreview, type ServerReview } from '../types/server-data';
import { type Review } from '../types/review';

export const adaptOfferPreview = (serverOffer: ServerOfferPreview): Offer => ({
  offerId: String(serverOffer.id),
  title: serverOffer.title,
  type: serverOffer.type,
  price: serverOffer.price,
  rating: serverOffer.rating,
  isPremium: serverOffer.isPremium,
  isFavorite: serverOffer.isFavorite,
  previewImage: serverOffer.previewImage,
  city: serverOffer.city.name,
  location: {
    latitude: serverOffer.location.latitude,
    longitude: serverOffer.location.longitude,
  },
});

export const adaptOfferDetails = (serverOffer: ServerOfferDetails): OfferDetails => ({
  ...adaptOfferPreview(serverOffer),
  images: serverOffer.images,
  description: [serverOffer.description],
  bedrooms: serverOffer.bedrooms,
  maxAdults: serverOffer.maxAdults,
  goods: serverOffer.goods,
  host: serverOffer.host,
});

export const adaptReview = (serverReview: ServerReview): Review => ({
  reviewId: String(serverReview.id),
  date: serverReview.date,
  user: {
    name: serverReview.user.name,
    avatarUrl: serverReview.user.avatarUrl,
  },
  rating: serverReview.rating,
  comment: serverReview.comment,
});
