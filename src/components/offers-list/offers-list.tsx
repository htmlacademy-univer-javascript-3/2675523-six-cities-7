import { useCallback, useState } from 'react';
import { type Offer } from '../../types/offer';
import OfferListItem from './offer-list-item';

type OffersListProps = {
  offers: Offer[];
  cardType?: 'cities' | 'near-places';
  activeOfferId?: string | null;
  onActiveOfferChange?: (offerId: string | null) => void;
};

function OffersList({
  offers,
  cardType = 'cities',
  activeOfferId,
  onActiveOfferChange,
}: OffersListProps) {
  const [localActiveOfferId, setLocalActiveOfferId] = useState<string | null>(null);
  const currentActiveOfferId = activeOfferId === undefined ? localActiveOfferId : activeOfferId;
  const isUncontrolled = activeOfferId === undefined;
  const handleOfferActiveStateChange = useCallback((offerId: string | null) => {
    if (isUncontrolled) {
      setLocalActiveOfferId(offerId);
      return;
    }

    onActiveOfferChange?.(offerId);
  }, [isUncontrolled, onActiveOfferChange]);
  const listClassName = cardType === 'near-places'
    ? 'near-places__list places__list'
    : 'cities__places-list places__list tabs__content';

  return (
    <div className={listClassName}>
      {offers.map((offer) => (
        <OfferListItem
          offer={offer}
          cardType={cardType}
          key={offer.offerId}
          isActive={offer.offerId === currentActiveOfferId}
          onActiveOfferChange={handleOfferActiveStateChange}
        />
      ))}
    </div>
  );
}

export default OffersList;
