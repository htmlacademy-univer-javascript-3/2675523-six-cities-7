import { createReducer } from '@reduxjs/toolkit';
import { setAuthorizationStatus, setUserProfile } from './action';
import { checkAuthorization, login } from './authorization-actions';
import { AuthorizationStatus, type AuthorizationStatus as AuthorizationStatusType } from '../types/authorization-status';
import { type UserProfile } from '../types/user';

export type UserState = {
  authorizationStatus: AuthorizationStatusType;
  profile: UserProfile | null;
  loginError: string | null;
};

export const INITIAL_USER_STATE: UserState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  profile: null,
  loginError: null,
};

const userReducer = createReducer(INITIAL_USER_STATE, (builder) => {
  builder
    .addCase(setAuthorizationStatus, (state, action) => {
      state.authorizationStatus = action.payload;
    })
    .addCase(setUserProfile, (state, action) => {
      state.profile = action.payload;
    })
    .addCase(checkAuthorization.pending, (state) => {
      state.authorizationStatus = AuthorizationStatus.Unknown;
    })
    .addCase(checkAuthorization.fulfilled, (state, action) => {
      state.profile = action.payload;
    })
    .addCase(checkAuthorization.rejected, (state) => {
      state.authorizationStatus = AuthorizationStatus.Unauthenticated;
      state.profile = null;
    })
    .addCase(login.pending, (state) => {
      state.loginError = null;
    })
    .addCase(login.fulfilled, (state, action) => {
      state.authorizationStatus = AuthorizationStatus.Authenticated;
      state.profile = action.payload;
      state.loginError = null;
    })
    .addCase(login.rejected, (state, action) => {
      state.authorizationStatus = AuthorizationStatus.Unauthenticated;
      state.profile = null;
      state.loginError = action.payload ?? action.error.message ?? 'Unable to sign in';
    });
});

export default userReducer;
