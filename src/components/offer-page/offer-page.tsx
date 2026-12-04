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

function OfferPage() {
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const offers = useSelector((state: RootState) => state.catalog.offers);
  const authorizationStatus = useSelector((state: RootState) => state.user.authorizationStatus);
  const offerPage = useSelector((state: RootState) => state.offerPage);
  const pageData = offerPage.data?.offer.id === id ? offerPage.data : null;
  const pageOffer = pageData?.offer;
  const nearbyOffersData = pageData?.nearbyOffers;
  const nearbyOffers = useMemo(() => nearbyOffersData?.slice(0, 3) ?? [], [nearbyOffersData]);
  const mapOffers = useMemo(() => pageOffer ? [pageOffer, ...nearbyOffers] : [], [pageOffer, nearbyOffers]);

  useEffect(() => {
    if (id) {
      dispatch(fetchOfferPage(id));
    }
  }, [dispatch, id]);

  if (!id) {
    return <NotFoundPage />;
  }

  if (offerPage.requestedOfferId === id && offerPage.isNotFound) {
    return <NotFoundPage />;
  }

  if (offerPage.requestedOfferId === id && offerPage.loadingError) {
    return (
      <div className="page page--gray">
        <main className="container" role="alert">
          <p>Unable to load this offer: {offerPage.loadingError}</p>
          <Link to="/">Return to the main page</Link>
        </main>
      </div>
    );
  }

  if (!pageData) {
    return <Spinner />;
  }

  const { offer, reviews } = pageData;
  const ratingWidth = Math.round(offer.rating) * 20;
  const offerTypeLabel = `${offer.type[0].toUpperCase()}${offer.type.slice(1)}`;
  const commentError = offerPage.commentError?.offerId === id ? offerPage.commentError.message : null;

  return (
    <div className="page">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to="/">
                <img className="header__logo" src="/markup/img/logo.svg" alt="6 cities logo" width="81" height="41" />
              </Link>
            </div>
            <nav className="header__nav">
              <ul className="header__nav-list">
                <li className="header__nav-item user">
                  <Link className="header__nav-link header__nav-link--profile" to="/favorites">
                    <div className="header__avatar-wrapper user__avatar-wrapper" />
                    <span className="header__user-name user__name">Oliver.conner@gmail.com</span>
                    <span className="header__favorite-count">{offers.filter((item) => item.isFavorite).length}</span>
                  </Link>
                </li>
                <li className="header__nav-item">
                  <Link className="header__nav-link" to="/login"><span className="header__signout">Sign out</span></Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main className="page__main page__main--offer">
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {offer.images.slice(0, 6).map((image) => (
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
                  offerId={offer.id}
                  isFavorite={offer.isFavorite}
                  buttonClassName="offer__bookmark-button"
                  activeClassName="offer__bookmark-button--active"
                  iconClassName="offer__bookmark-icon"
                  iconWidth={31}
                  iconHeight={33}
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
                  {offer.bedrooms} {offer.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
                </li>
                <li className="offer__feature offer__feature--adults">
                  Max {offer.maxAdults} {offer.maxAdults === 1 ? 'adult' : 'adults'}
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
                    <img className="offer__avatar user__avatar" src={offer.host.avatarUrl} width="74" height="74" alt={`${offer.host.name} avatar`} />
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
                {authorizationStatus === AuthorizationStatus.Auth && (
                  <ReviewForm
                    offerId={offer.id}
                    isSubmitting={offerPage.submittingCommentOfferId === id}
                    errorMessage={commentError}
                  />
                )}
              </section>
            </div>
          </div>
          <Map offers={mapOffers} activeOfferId={offer.id} className="offer__map map" />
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
