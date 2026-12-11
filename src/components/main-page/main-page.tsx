import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { changeActiveOffer, changeCity, changeSortType } from '../../store/action';
import { type AppDispatch, type RootState } from '../../store';
import { fetchOffers } from '../../store/api-actions';
import { AuthorizationStatus } from '../../types/authorization-status';
import { type SortType } from '../../types/sort-type';
import { selectCityOffers, selectSortedCityOffers } from '../../store/selectors';
import { CITIES } from '../../constants';
import CitiesList from '../cities-list/cities-list';
import Map from '../map/map';
import OffersList from '../offers-list/offers-list';
import SortingOptions from '../sorting-options/sorting-options';
import Spinner from '../spinner/spinner';
import MainEmptyPage from '../main-empty-page/main-empty-page';
import PageHeader from '../page-header/page-header';

function MainPage() {
  const dispatch = useDispatch<AppDispatch>();
  const currentCity = useSelector((state: RootState) => state.catalog.city);
  const isOffersLoading = useSelector((state: RootState) => state.catalog.isOffersLoading);
  const authorizationStatus = useSelector((state: RootState) => state.user.authorizationStatus);
  const sortType = useSelector((state: RootState) => state.catalog.sortType);
  const offersError = useSelector((state: RootState) => state.catalog.offersError);
  const activeOfferId = useSelector((state: RootState) => state.catalog.activeOfferId);
  const cityOffers = useSelector(selectCityOffers);
  const sortedOffers = useSelector(selectSortedCityOffers);
  const isCityEmpty = cityOffers.length === 0;
  const handleOffersRetryButtonClick = () => {
    void dispatch(fetchOffers());
  };

  const handleOfferActiveStateChange = useCallback((offerId: string | null) => {
    dispatch(changeActiveOffer(offerId));
  }, [dispatch]);
  const handleCityTabSelection = (city: string) => dispatch(changeCity(city));
  const handleSortOptionSelection = (nextSortType: SortType) => dispatch(changeSortType(nextSortType));

  if (isOffersLoading || authorizationStatus === AuthorizationStatus.Unknown) {
    return <Spinner />;
  }

  if (offersError) {
    return (
      <div className="page page--gray page--main">
        <PageHeader isLogoActive />
        <main className="page__main page__main--index">
          <section className="container" role="alert">
            <p>{offersError}</p>
            <button className="button" type="button" onClick={handleOffersRetryButtonClick}>Try again</button>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="page page--gray page--main">
      <PageHeader isLogoActive />

      <main className={`page__main page__main--index${isCityEmpty ? ' page__main--index-empty' : ''}`}>
        <h1 className="visually-hidden">Cities</h1>
        <div className="tabs">
          <section className="locations container">
            <CitiesList
              cities={CITIES}
              currentCity={currentCity}
              onCityClick={handleCityTabSelection}
            />
          </section>
        </div>
        <div className="cities">
          {isCityEmpty ? (
            <MainEmptyPage city={currentCity} />
          ) : (
            <div className="cities__places-container container">
              <section className="cities__places places">
                <h2 className="visually-hidden">Places</h2>
                <b className="places__found">{cityOffers.length} places to stay in {currentCity}</b>
                <SortingOptions
                  sortType={sortType}
                  onSortTypeChange={handleSortOptionSelection}
                />
                <OffersList
                  offers={sortedOffers}
                  activeOfferId={activeOfferId}
                  onActiveOfferChange={handleOfferActiveStateChange}
                />
              </section>
              <div className="cities__right-section">
                <Map offers={cityOffers} activeOfferId={activeOfferId} />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default MainPage;
