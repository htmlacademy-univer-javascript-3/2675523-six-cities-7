import { useEffect } from 'react';
import { type ReactNode } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { type AppDispatch, type RootState } from '../../store';
import { changeCity } from '../../store/action';
import { fetchFavoriteOffers } from '../../store/api-actions';
import { selectFavoriteOffers } from '../../store/selectors';
import Spinner from '../spinner/spinner';
import { type Offer } from '../../types/offer';
import FavoritesEmptyPage from '../favorites-empty-page/favorites-empty-page';
import PlaceCard from '../place-card/place-card';
import PageHeader from '../page-header/page-header';
import { FOOTER_LOGO_HEIGHT, FOOTER_LOGO_WIDTH } from '../../constants';

function FavoritesPage() {
  const dispatch = useDispatch<AppDispatch>();
  const favoriteOffers = useSelector(selectFavoriteOffers);
  const isLoading = useSelector((state: RootState) => state.catalog.isFavoriteOffersLoading);
  const loadError = useSelector((state: RootState) => state.catalog.favoriteOffersError);

  useEffect(() => {
    dispatch(fetchFavoriteOffers());
  }, [dispatch]);

  const handleFavoritesRetryButtonClick = () => {
    void dispatch(fetchFavoriteOffers());
  };
  const handleFavoriteCityLinkClick = (city: string) => dispatch(changeCity(city));

  if (isLoading) {
    return <Spinner />;
  }

  const offersByCity = favoriteOffers.reduce<Record<string, Offer[]>>((groups, offer) => {
    groups[offer.city] ??= [];
    groups[offer.city].push(offer);
    return groups;
  }, {});

  const isEmpty = favoriteOffers.length === 0;
  let content: ReactNode;

  if (loadError) {
    content = (
      <main className="page__main page__main--favorites">
        <div className="page__favorites-container container">
          <section role="alert">
            <p>{loadError}</p>
            <button className="button" type="button" onClick={handleFavoritesRetryButtonClick}>Try again</button>
          </section>
        </div>
      </main>
    );
  } else if (isEmpty) {
    content = (
      <main className="page__main page__main--favorites page__main--favorites-empty">
        <div className="page__favorites-container container">
          <section className="favorites favorites--empty">
            <FavoritesEmptyPage />
          </section>
        </div>
      </main>
    );
  } else {
    content = (
      <main className="page__main page__main--favorites">
        <div className="page__favorites-container container">
          <section className="favorites">
            <h1 className="favorites__title">Saved listing</h1>
            <ul className="favorites__list">
              {Object.entries(offersByCity).map(([city, cityOffers]) => (
                <li className="favorites__locations-items" key={city}>
                  <div className="favorites__locations locations locations--current">
                    <div className="locations__item">
                      <Link className="locations__item-link" to="/" onClick={() => handleFavoriteCityLinkClick(city)}>
                        <span>{city}</span>
                      </Link>
                    </div>
                  </div>
                  <div className="favorites__places">
                    {cityOffers.map((offer) => (
                      <PlaceCard offer={offer} cardType="favorites" key={offer.offerId} />
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    );
  }

  return (
    <div className={`page${isEmpty && !loadError ? ' page--favorites-empty' : ''}`}>
      <PageHeader />
      {content}
      <footer className="footer container">
        <Link className="footer__logo-link" to="/">
          <img className="footer__logo" src="/markup/img/logo.svg" alt="6 cities logo" width={FOOTER_LOGO_WIDTH} height={FOOTER_LOGO_HEIGHT} />
        </Link>
      </footer>
    </div>
  );
}

export default FavoritesPage;
