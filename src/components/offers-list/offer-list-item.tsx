import { memo } from 'react';
import { type Offer } from '../../types/offer';
import PlaceCard from '../place-card/place-card';

type OfferListItemProps = {
  offer: Offer;
  cardType: 'cities' | 'near-places';
  isActive: boolean;
  onActiveOfferChange: (offerId: string | null) => void;
};

function OfferListItem({ offer, cardType, isActive, onActiveOfferChange }: OfferListItemProps) {
  const handlePlaceCardMouseEnter = () => onActiveOfferChange(offer.offerId);
  const handlePlaceCardMouseLeave = () => onActiveOfferChange(null);

  return (
    <PlaceCard
      offer={offer}
      cardType={cardType}
      isActive={isActive}
      onMouseEnter={handlePlaceCardMouseEnter}
      onMouseLeave={handlePlaceCardMouseLeave}
    />
  );
}

const MemoizedOfferListItem = memo(OfferListItem);

export default MemoizedOfferListItem;
