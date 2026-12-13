import { combineReducers } from '@reduxjs/toolkit';
import offersReducer, { INITIAL_OFFERS_STATE } from './offers-reducer';
import userReducer, { INITIAL_USER_STATE } from './user-reducer';
import offerPageReducer, { INITIAL_OFFER_PAGE_STATE } from './offer-page-reducer';

const reducer = combineReducers({
  catalog: offersReducer,
  user: userReducer,
  offerPage: offerPageReducer,
});

export type State = ReturnType<typeof reducer>;

export const INITIAL_STATE: State = {
  catalog: INITIAL_OFFERS_STATE,
  user: INITIAL_USER_STATE,
  offerPage: INITIAL_OFFER_PAGE_STATE,
};

export default reducer;
