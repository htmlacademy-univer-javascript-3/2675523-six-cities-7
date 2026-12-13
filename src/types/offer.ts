export type OfferType = 'apartment' | 'room' | 'house' | 'hotel';

export type Offer = {
  offerId: string;
  title: string;
  type: OfferType;
  price: number;
  rating: number;
  isPremium: boolean;
  isFavorite: boolean;
  previewImage: string;
  city: string;
  location: {
    latitude: number;
    longitude: number;
  };
};

export type OfferDetails = Offer & {
  images: string[];
  description: string[];
  bedrooms: number;
  maxAdults: number;
  goods: string[];
  host: {
    name: string;
    avatarUrl: string;
    isPro: boolean;
  };
};
