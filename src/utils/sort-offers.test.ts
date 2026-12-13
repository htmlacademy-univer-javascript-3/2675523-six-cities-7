import { describe, expect, it } from 'vitest';
import sortOffers from './sort-offers';
import { makeOffer } from '../tests/fixtures';

describe('sortOffers', () => {
  const offers = [
    makeOffer({ offerId: 'mid', price: 100, rating: 4 }),
    makeOffer({ offerId: 'cheap', price: 50, rating: 3 }),
    makeOffer({ offerId: 'top-rated', price: 200, rating: 5 }),
  ];

  it('preserves server order for Popular and does not mutate the source array', () => {
    const sorted = sortOffers(offers, 'Popular');

    expect(sorted.map((offer) => offer.offerId)).toEqual(['mid', 'cheap', 'top-rated']);
    expect(offers.map((offer) => offer.offerId)).toEqual(['mid', 'cheap', 'top-rated']);
  });

  it('sorts from low to high price', () => {
    expect(sortOffers(offers, 'Price: low to high').map((offer) => offer.offerId)).toEqual(['cheap', 'mid', 'top-rated']);
  });

  it('sorts from high to low price', () => {
    expect(sortOffers(offers, 'Price: high to low').map((offer) => offer.offerId)).toEqual(['top-rated', 'mid', 'cheap']);
  });

  it('sorts by descending rating', () => {
    expect(sortOffers(offers, 'Top rated first').map((offer) => offer.offerId)).toEqual(['top-rated', 'mid', 'cheap']);
  });
});
