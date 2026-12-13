import axios from 'axios';
import { dropToken, getToken } from './token';
import { UNAUTHORIZED_STATUS_CODE } from '../constants';

const BACKEND_URL = 'https://14.design.htmlacademy.pro/six-cities';
const REQUEST_TIMEOUT = 5000;

const createApiClient = () => {
  const apiClient = axios.create({
    baseURL: BACKEND_URL,
    timeout: REQUEST_TIMEOUT,
  });

  apiClient.interceptors.request.use((config) => {
    const token = getToken();

    if (token) {
      config.headers.set('X-Token', token);
    }

    return config;
  });

  apiClient.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (axios.isAxiosError(error) && error.response?.status === UNAUTHORIZED_STATUS_CODE) {
        dropToken();
      }

      return Promise.reject(error);
    }
  );

  return apiClient;
};

export default createApiClient;
