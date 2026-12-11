import { describe, expect, it } from 'vitest';
import { setAuthorizationStatus, setUserProfile } from './action';
import { checkAuthorization, login } from './authorization-actions';
import userReducer, { INITIAL_USER_STATE } from './user-reducer';
import { AuthorizationStatus } from '../types/authorization-status';
import { type UserProfile } from '../types/user';

const USER_PROFILE_FIXTURE: UserProfile = { email: 'guest@example.com', avatarUrl: '/img/guest.jpg' };

describe('userReducer', () => {
  it('returns the initial state', () => {
    expect(userReducer(undefined, { type: 'unknown' })).toEqual(INITIAL_USER_STATE);
  });

  it('stores authorization status and user information', () => {
    const authorized = userReducer(INITIAL_USER_STATE, setAuthorizationStatus(AuthorizationStatus.Authenticated));
    expect(authorized.authorizationStatus).toBe(AuthorizationStatus.Authenticated);
    expect(userReducer(authorized, setUserProfile(USER_PROFILE_FIXTURE)).profile).toEqual(USER_PROFILE_FIXTURE);
    expect(userReducer(authorized, setUserProfile(null)).profile).toBeNull();
  });

  it('resets the authorization status while checking authentication', () => {
    const state = { ...INITIAL_USER_STATE, authorizationStatus: AuthorizationStatus.Authenticated };
    expect(userReducer(state, checkAuthorization.pending('request-1', undefined)).authorizationStatus).toBe(AuthorizationStatus.Unknown);
  });

  it('stores the user after authentication is checked', () => {
    const next = userReducer(INITIAL_USER_STATE, checkAuthorization.fulfilled(USER_PROFILE_FIXTURE, 'request-1', undefined));
    expect(next.profile).toEqual(USER_PROFILE_FIXTURE);
  });

  it('clears user information when authentication check fails', () => {
    const state = { ...INITIAL_USER_STATE, authorizationStatus: AuthorizationStatus.Authenticated, profile: USER_PROFILE_FIXTURE };
    const next = userReducer(state, checkAuthorization.rejected(new Error('Failed'), 'request-1', undefined));

    expect(next.authorizationStatus).toBe(AuthorizationStatus.Unauthenticated);
    expect(next.profile).toBeNull();
  });

  it('authorizes the user after login succeeds', () => {
    const next = userReducer(INITIAL_USER_STATE, login.fulfilled(USER_PROFILE_FIXTURE, 'request-1', {
      email: USER_PROFILE_FIXTURE.email,
      password: 'password1',
    }));

    expect(next.authorizationStatus).toBe(AuthorizationStatus.Authenticated);
    expect(next.profile).toEqual(USER_PROFILE_FIXTURE);
  });

  it('clears user information when login fails', () => {
    const state = { ...INITIAL_USER_STATE, authorizationStatus: AuthorizationStatus.Authenticated, profile: USER_PROFILE_FIXTURE };
    const next = userReducer(state, login.rejected(new Error('Failed'), 'request-1', {
      email: USER_PROFILE_FIXTURE.email,
      password: 'password1',
    }));

    expect(next.authorizationStatus).toBe(AuthorizationStatus.Unauthenticated);
    expect(next.profile).toBeNull();
  });
});
