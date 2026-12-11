import { afterEach, describe, expect, it } from 'vitest';
import MockAdapter from 'axios-mock-adapter';
import createApiClient from './api';
import { saveToken } from './token';

describe('API client', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('sends the saved token with requests', async () => {
    const apiClient = createApiClient();
    const mock = new MockAdapter(apiClient);
    saveToken('test-token');
    mock.onGet('/offers').reply(200, []);

    await apiClient.get('/offers');

    expect(mock.history.get[0].headers?.['X-Token']).toBe('test-token');
    mock.restore();
  });

  it('clears the saved token after an unauthorized response', async () => {
    const apiClient = createApiClient();
    const mock = new MockAdapter(apiClient);
    saveToken('expired-token');
    mock.onGet('/login').reply(401);

    await expect(apiClient.get('/login')).rejects.toMatchObject({ response: { status: 401 } });

    expect(localStorage.getItem('six-cities-token')).toBeNull();
    mock.restore();
  });
});
