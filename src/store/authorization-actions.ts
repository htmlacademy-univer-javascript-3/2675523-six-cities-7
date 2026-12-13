import { createAsyncThunk } from '@reduxjs/toolkit';
import axios, { type AxiosInstance } from 'axios';
import { saveToken } from '../services/token';
import { setAuthorizationStatus, setUserProfile } from './action';
import { AuthorizationStatus } from '../types/authorization-status';
import { type UserProfile } from '../types/user';
import { UNAUTHORIZED_STATUS_CODE } from '../constants';

type AuthorizationResponse = UserProfile & {
  token: string;
};

export type LoginCredentials = {
  email: string;
  password: string;
};

type ThunkConfig = {
  extra: AxiosInstance;
};

const saveAuthorizationResponse = (authorizationResponse: AuthorizationResponse): UserProfile => {
  saveToken(authorizationResponse.token);

  return {
    email: authorizationResponse.email,
    avatarUrl: authorizationResponse.avatarUrl,
  };
};

const getLoginErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Unable to reach the server. Check your connection and try again.';
    }

    if (error.response.status === UNAUTHORIZED_STATUS_CODE) {
      return 'The email or password is incorrect.';
    }
  }

  return 'Unable to sign in. Please try again.';
};

export const checkAuthorization = createAsyncThunk<UserProfile, void, ThunkConfig>(
  'user/checkAuthorization',
  async (unusedArgument, { extra: apiClient, dispatch }) => {
    void unusedArgument;
    const { data } = await apiClient.get<AuthorizationResponse>('/login');
    const user = saveAuthorizationResponse(data);
    dispatch(setUserProfile(user));
    dispatch(setAuthorizationStatus(AuthorizationStatus.Authenticated));
    return user;
  }
);

export const login = createAsyncThunk<UserProfile, LoginCredentials, ThunkConfig & { rejectValue: string }>(
  'user/login',
  async (credentials, { extra: apiClient, rejectWithValue }) => {
    try {
      const { data } = await apiClient.post<AuthorizationResponse>('/login', credentials);
      return saveAuthorizationResponse(data);
    } catch (error) {
      return rejectWithValue(getLoginErrorMessage(error));
    }
  }
);
