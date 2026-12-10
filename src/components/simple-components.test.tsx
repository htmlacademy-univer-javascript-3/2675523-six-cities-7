import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import CitiesList from './cities-list/cities-list';
import FavoriteButton from './favorite-button/favorite-button';
import FavoritesEmptyPage from './favorites-empty-page/favorites-empty-page';
import LoginPage from './login-page/login-page';
import MainEmptyPage from './main-empty-page/main-empty-page';
import NotFoundPage from './not-found-page/not-found-page';
import OfferNotLoggedPage from './offer-not-logged-page/offer-not-logged-page';
import OffersList from './offers-list/offers-list';
import PlaceCard from './place-card/place-card';
import ReviewForm from './review-form/review-form';
import ReviewsList from './reviews-list/reviews-list';
import SortingOptions from './sorting-options/sorting-options';
import Spinner from './spinner/spinner';
import { AuthorizationStatus } from '../types/authorization-status';
import { makeOffer, review } from '../tests/fixtures';
import { renderWithProviders } from '../tests/test-utils';

describe('simple components', () => {
  it('renders city choices and marks the current city', () => {
    renderWithProviders(
      <CitiesList cities={['Amsterdam', 'Paris']} currentCity="Paris" onCityClick={vi.fn()} />
    );

    expect(screen.getByRole('link', { name: 'Paris' })).toHaveClass('tabs__item--active');
    expect(screen.getByRole('link', { name: 'Amsterdam' })).not.toHaveClass('tabs__item--active');
  });

  it('renders the empty city message for the selected city', () => {
    renderWithProviders(<MainEmptyPage city="Paris" />);

    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.getByText(/in Paris/)).toBeInTheDocument();
  });

  it('renders the empty favorites message', () => {
    renderWithProviders(<FavoritesEmptyPage />);

    expect(screen.getByText('Nothing yet saved.')).toBeInTheDocument();
    expect(screen.getByText(/Save properties to narrow down search/)).toBeInTheDocument();
  });

  it('renders the not-logged offer page content', () => {
    renderWithProviders(<OfferNotLoggedPage />);

    expect(screen.getByText('Sign in')).toBeInTheDocument();
    expect(screen.getByText('Meet the host')).toBeInTheDocument();
    expect(screen.getByText('Other places in the neighbourhood')).toBeInTheDocument();
  });

  it('renders the loading status', () => {
    renderWithProviders(<Spinner />);

    expect(screen.getByRole('status', { name: 'Loading offers' })).toBeInTheDocument();
  });

  it('renders the not-found page and its home link', () => {
    renderWithProviders(<NotFoundPage />);

    expect(screen.getByRole('heading', { name: '404 Not Found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Вернуться на главную' })).toHaveAttribute('href', '/');
  });

  it('renders a login form for an unauthenticated user', () => {
    renderWithProviders(<LoginPage />, { authorizationStatus: AuthorizationStatus.NoAuth });

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('renders sorting options with the current choice selected', () => {
    renderWithProviders(<SortingOptions sortType="Top rated first" onSortTypeChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Top rated first' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Top rated first' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'Popular' })).toHaveAttribute('aria-selected', 'false');
  });

  it('renders offer details in a place card', () => {
    renderWithProviders(<PlaceCard offer={makeOffer()} />);

    expect(screen.getByRole('heading', { name: 'Cozy Amsterdam apartment' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Cozy Amsterdam apartment' })).toHaveAttribute('src', '/img/apartment.jpg');
    expect(screen.getByText('€120')).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add to bookmarks' })).toBeDisabled();
  });

  it('renders favorite button state from its props', () => {
    renderWithProviders(
      <FavoriteButton
        offerId="offer-1"
        isFavorite
        buttonClassName="bookmark"
        activeClassName="bookmark--active"
        iconClassName="bookmark__icon"
        iconWidth={18}
        iconHeight={19}
      />
    );

    expect(screen.getByRole('button', { name: 'Remove from bookmarks' })).toHaveClass('bookmark--active');
  });

  it('renders all offers in a list', () => {
    renderWithProviders(
      <OffersList
        offers={[
          makeOffer({ id: 'offer-1' }),
          makeOffer({ id: 'offer-2', title: 'Canal house' }),
        ]}
      />
    );

    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: 'Canal house' })).toBeInTheDocument();
  });

  it('renders reviews from newest to oldest', () => {
    const olderReview = { ...review, id: 'older', comment: 'Older stay', date: '2023-05-01T10:00:00.000Z' };
    const newerReview = { ...review, id: 'newer', comment: 'Newer stay', date: '2024-05-01T10:00:00.000Z' };
    renderWithProviders(<ReviewsList reviews={[olderReview, newerReview]} />);

    expect(screen.getByRole('heading', { name: /Reviews.*2/ })).toBeInTheDocument();
    const comments = screen.getAllByText(/(Older|Newer) stay/).map((element) => element.textContent);
    expect(comments).toEqual(['Newer stay', 'Older stay']);
  });

  it('renders the initial review form with submit disabled', () => {
    renderWithProviders(<ReviewForm offerId="offer-1" isSubmitting={false} errorMessage={null} />);

    expect(screen.getByLabelText('Your review')).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });
});
