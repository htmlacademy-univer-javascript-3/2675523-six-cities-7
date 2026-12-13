import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { type AppDispatch, type RootState } from '../../store';
import { fetchOfferPage } from '../../store/offer-page-actions';
import { AuthorizationStatus } from '../../types/authorization-status';
import NotFoundPage from '../not-found-page/not-found-page';
import Map from '../map/map';
import OffersList from '../offers-list/offers-list';
import ReviewForm from '../review-form/review-form';
import ReviewsList from '../reviews-list/reviews-list';
import Spinner from '../spinner/spinner';
import FavoriteButton from '../favorite-button/favorite-button';
import PageHeader from '../page-header/page-header';
import {
  HOST_AVATAR_SIZE,
  MAX_NEARBY_OFFERS_COUNT,
  MAX_OFFER_IMAGES_COUNT,
  OFFER_FAVORITE_BUTTON_ICON_HEIGHT,
  OFFER_FAVORITE_BUTTON_ICON_WIDTH,
  RATING_STEP_PERCENTAGE,
  SINGLE_ITEM_COUNT,
} from '../../constants';

function OfferPage() {
  const { id: offerId } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const authorizationStatus = useSelector((state: RootState) => state.user.authorizationStatus);
  const offerPage = useSelector((state: RootState) => state.offerPage);
  const offerPageData = offerPage.data?.offer.offerId === offerId ? offerPage.data : null;
  const pageOffer = offerPageData?.offer;
  const nearbyOffersData = offerPageData?.nearbyOffers;
  const nearbyOffers = useMemo(
    () => nearbyOffersData?.slice(0, MAX_NEARBY_OFFERS_COUNT) ?? [],
    [nearbyOffersData]
  );
  const mapOffers = useMemo(() => pageOffer ? [pageOffer, ...nearbyOffers] : [], [pageOffer, nearbyOffers]);

  useEffect(() => {
    if (offerId) {
      dispatch(fetchOfferPage(offerId));
    }
  }, [dispatch, offerId]);

  if (!offerId) {
    return <NotFoundPage />;
  }

  if (offerPage.requestedOfferId === offerId && offerPage.isNotFound) {
    return <NotFoundPage />;
  }

  if (offerPage.requestedOfferId === offerId && offerPage.loadingError) {
    return (
      <div className="page page--gray">
        <main className="container" role="alert">
          <p>Unable to load this offer: {offerPage.loadingError}</p>
          <Link to="/">Return to the main page</Link>
        </main>
      </div>
    );
  }

  if (!offerPageData) {
    return <Spinner />;
  }

  const { offer, reviews } = offerPageData;
  const ratingWidth = Math.round(offer.rating) * RATING_STEP_PERCENTAGE;
  const offerTypeLabel = `${offer.type[0].toUpperCase()}${offer.type.slice(1)}`;
  const commentError = offerPage.commentError?.offerId === offerId ? offerPage.commentError.message : null;

  return (
    <div className="page">
      <PageHeader />

      <main className="page__main page__main--offer">
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {offer.images.slice(0, MAX_OFFER_IMAGES_COUNT).map((image) => (
                <div className="offer__image-wrapper" key={image}>
                  <img className="offer__image" src={image} alt={`Photo of ${offer.title}`} />
                </div>
              ))}
            </div>
          </div>
          <div className="offer__container container">
            <div className="offer__wrapper">
              {offer.isPremium && <div className="offer__mark"><span>Premium</span></div>}
              <div className="offer__name-wrapper">
                <h1 className="offer__name">{offer.title}</h1>
                <FavoriteButton
                  offerId={offer.offerId}
                  isFavorite={offer.isFavorite}
                  buttonClassName="offer__bookmark-button"
                  activeClassName="offer__bookmark-button--active"
                  iconClassName="offer__bookmark-icon"
                  iconWidth={OFFER_FAVORITE_BUTTON_ICON_WIDTH}
                  iconHeight={OFFER_FAVORITE_BUTTON_ICON_HEIGHT}
                />
              </div>
              <div className="offer__rating rating">
                <div className="offer__stars rating__stars">
                  <span style={{ width: `${ratingWidth}%` }} />
                  <span className="visually-hidden">Rating</span>
                </div>
                <span className="offer__rating-value rating__value">{offer.rating}</span>
              </div>
              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">{offerTypeLabel}</li>
                <li className="offer__feature offer__feature--bedrooms">
                  {offer.bedrooms} {offer.bedrooms === SINGLE_ITEM_COUNT ? 'Bedroom' : 'Bedrooms'}
                </li>
                <li className="offer__feature offer__feature--adults">
                  Max {offer.maxAdults} {offer.maxAdults === SINGLE_ITEM_COUNT ? 'adult' : 'adults'}
                </li>
              </ul>
              <div className="offer__price">
                <b className="offer__price-value">&euro;{offer.price}</b>
                <span className="offer__price-text">&nbsp;night</span>
              </div>
              <div className="offer__inside">
                <h2 className="offer__inside-title">What&apos;s inside</h2>
                <ul className="offer__inside-list">
                  {offer.goods.map((good) => <li className="offer__inside-item" key={good}>{good}</li>)}
                </ul>
              </div>
              <div className="offer__host">
                <h2 className="offer__host-title">Meet the host</h2>
                <div className="offer__host-user user">
                  <div className={`offer__avatar-wrapper${offer.host.isPro ? ' offer__avatar-wrapper--pro' : ''} user__avatar-wrapper`}>
                    <img className="offer__avatar user__avatar" src={offer.host.avatarUrl} width={HOST_AVATAR_SIZE} height={HOST_AVATAR_SIZE} alt={`${offer.host.name} avatar`} />
                  </div>
                  <span className="offer__user-name">{offer.host.name}</span>
                  {offer.host.isPro && <span className="offer__user-status">Pro</span>}
                </div>
                <div className="offer__description">
                  {offer.description.map((paragraph) => <p className="offer__text" key={paragraph}>{paragraph}</p>)}
                </div>
              </div>
              <section className="offer__reviews reviews">
                <ReviewsList reviews={reviews} />
                {authorizationStatus === AuthorizationStatus.Authenticated && (
                  <ReviewForm
                    offerId={offer.offerId}
                    isSubmitting={offerPage.submittingCommentOfferId === offerId}
                    errorMessage={commentError}
                  />
                )}
              </section>
            </div>
          </div>
          <Map offers={mapOffers} activeOfferId={offer.offerId} className="offer__map map" />
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">Other places in the neighbourhood</h2>
            <OffersList offers={nearbyOffers} cardType="near-places" />
          </section>
        </div>
      </main>
    </div>
  );
}

export default OfferPage;
