import { describe, expect, it } from 'vitest';
import { setAuthorizationStatus, setUserInfo } from './action';
import { checkAuth, login } from './auth-actions';
import userReducer, { initialUserState } from './user-reducer';
import { AuthorizationStatus } from '../types/authorization-status';
import { type UserInfo } from '../types/user';

const user: UserInfo = { email: 'guest@example.com', avatarUrl: '/img/guest.jpg' };

describe('userReducer', () => {
  it('returns the initial state', () => {
    expect(userReducer(undefined, { type: 'unknown' })).toEqual(initialUserState);
  });

  it('stores authorization status and user information', () => {
    const authorized = userReducer(initialUserState, setAuthorizationStatus(AuthorizationStatus.Auth));
    expect(authorized.authorizationStatus).toBe(AuthorizationStatus.Auth);
    expect(userReducer(authorized, setUserInfo(user)).info).toEqual(user);
    expect(userReducer(authorized, setUserInfo(null)).info).toBeNull();
  });

  it('resets the authorization status while checking authentication', () => {
    const state = { ...initialUserState, authorizationStatus: AuthorizationStatus.Auth };
    expect(userReducer(state, checkAuth.pending('request-1', undefined)).authorizationStatus).toBe(AuthorizationStatus.Unknown);
  });

  it('stores the user after authentication is checked', () => {
    const next = userReducer(initialUserState, checkAuth.fulfilled(user, 'request-1', undefined));
    expect(next.info).toEqual(user);
  });

  it('clears user information when authentication check fails', () => {
    const state = { ...initialUserState, authorizationStatus: AuthorizationStatus.Auth, info: user };
    const next = userReducer(state, checkAuth.rejected({ message: 'Failed' }, 'request-1', undefined));

    expect(next.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    expect(next.info).toBeNull();
  });

  it('authorizes the user after login succeeds', () => {
    const next = userReducer(initialUserState, login.fulfilled(user, 'request-1', {
      email: user.email,
      password: 'password1',
    }));

    expect(next.authorizationStatus).toBe(AuthorizationStatus.Auth);
    expect(next.info).toEqual(user);
  });

  it('clears user information when login fails', () => {
    const state = { ...initialUserState, authorizationStatus: AuthorizationStatus.Auth, info: user };
    const next = userReducer(state, login.rejected({ message: 'Failed' }, 'request-1', {
      email: user.email,
      password: 'password1',
    }));

    expect(next.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    expect(next.info).toBeNull();
  });
});
