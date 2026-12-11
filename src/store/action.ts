import { createAction } from '@reduxjs/toolkit';
import { type SortType } from '../types/sort-type';
import { type AuthorizationStatus } from '../types/authorization-status';
import { type UserProfile } from '../types/user';

export const changeCity = createAction<string>('offers/changeCity');
export const changeSortType = createAction<SortType>('offers/changeSortType');
export const changeActiveOffer = createAction<string | null>('offers/changeActiveOffer');
export const setAuthorizationStatus = createAction<AuthorizationStatus>('user/setAuthorizationStatus');
export const setUserProfile = createAction<UserProfile | null>('user/setUserProfile');
