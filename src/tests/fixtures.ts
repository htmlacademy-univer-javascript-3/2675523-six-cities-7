import { type Offer } from '../types/offer';
import { type Review } from '../types/review';
import { type ServerOfferDetails, type ServerOfferPreview, type ServerReview } from '../types/server-data';

export const makeOffer = (overrides: Partial<Offer> = {}): Offer => ({
  offerId: 'offer-1',
  title: 'Cozy Amsterdam apartment',
  type: 'apartment',
  price: 120,
  rating: 4.8,
  isPremium: true,
  isFavorite: false,
  previewImage: '/img/apartment.jpg',
  city: 'Amsterdam',
  ...overrides,
  location: {
    latitude: overrides.location?.latitude ?? 52.374,
    longitude: overrides.location?.longitude ?? 4.9,
  },
});

export const SERVER_OFFER_PREVIEW: ServerOfferPreview = {
  id: 1,
  title: 'Cozy Amsterdam apartment',
  type: 'apartment',
  price: 120,
  rating: 4.8,
  isPremium: true,
  isFavorite: false,
  previewImage: '/img/apartment.jpg',
  city: {
    name: 'Amsterdam',
    location: { latitude: 52.37, longitude: 4.9, zoom: 13 },
  },
  location: { latitude: 52.374, longitude: 4.9, zoom: 13 },
};

export const SERVER_OFFER_DETAILS: ServerOfferDetails = {
  ...SERVER_OFFER_PREVIEW,
  images: ['/img/apartment-1.jpg', '/img/apartment-2.jpg'],
  description: 'A bright apartment in the city centre.',
  bedrooms: 2,
  maxAdults: 3,
  goods: ['Wi-Fi', 'Kitchen'],
  host: {
    name: 'Alex',
    avatarUrl: '/img/host.jpg',
    isPro: true,
  },
};

export const SERVER_REVIEW: ServerReview = {
  id: 10,
  date: '2024-05-01T10:00:00.000Z',
  user: {
    name: 'Sam',
    avatarUrl: '/img/sam.jpg',
    isPro: false,
  },
  rating: 5,
  comment: 'A lovely place to stay.',
};

export const REVIEW_FIXTURE: Review = {
  reviewId: '10',
  user: {
    name: 'Sam',
    avatarUrl: '/img/sam.jpg',
  },
  rating: 5,
  comment: 'A lovely place to stay.',
  date: '2024-05-01T10:00:00.000Z',
};
