import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  api,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from './client';

describe('api client', () => {
  beforeEach(() => {
    window.localStorage.clear();
    setUnauthorizedHandler(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('stores token on successful login', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ access_token: 'jwt-123' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await api.loginUser({ email: 'a@b.com', password: 'password123' });
    expect(getStoredToken()).toBe('jwt-123');
  });

  it('clears token and invokes unauthorized handler on 401 responses', async () => {
    setStoredToken('expired-token');
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Token expired' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await expect(api.getMe()).rejects.toThrow(ApiError);
    expect(getStoredToken()).toBeNull();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('does not fall back to sample data when DEV is false', async () => {
    vi.stubEnv('DEV', false);
    setStoredToken('valid-token');

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Not Found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await expect(api.listSpaces()).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
    });
  });

  it('turns AbortError into a 408 timeout ApiError', async () => {
    const abortErr = new Error('Aborted');
    abortErr.name = 'AbortError';
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(abortErr);

    await expect(api.getHealth()).rejects.toMatchObject({
      name: 'ApiError',
      status: 408,
    });
  });
});
