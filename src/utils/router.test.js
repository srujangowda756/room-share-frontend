import { describe, expect, it } from 'vitest';
import { buildHashRoute, parseHashRoute } from './router';

describe('router', () => {
  it('parses root, auth, spaces, profile, my-space, and admin hashes', () => {
    expect(parseHashRoute('')).toEqual({ route: 'home', authTab: 'login', spaceId: null });
    expect(parseHashRoute('#/')).toEqual({ route: 'home', authTab: 'login', spaceId: null });
    expect(parseHashRoute('#/auth')).toEqual({ route: 'auth', authTab: 'login', spaceId: null });
    expect(parseHashRoute('#/auth/register')).toEqual({
      route: 'auth',
      authTab: 'register',
      spaceId: null,
    });
    expect(parseHashRoute('#/spaces')).toEqual({ route: 'spaces', authTab: 'login', spaceId: null });
    expect(parseHashRoute('#/spaces/space%201')).toEqual({
      route: 'space-detail',
      authTab: 'login',
      spaceId: 'space 1',
    });
    expect(parseHashRoute('#/my-space')).toEqual({ route: 'space', authTab: 'login', spaceId: null });
    expect(parseHashRoute('#/profile')).toEqual({ route: 'profile', authTab: 'login', spaceId: null });
    expect(parseHashRoute('#/admin')).toEqual({ route: 'admin', authTab: 'login', spaceId: null });
  });

  it('returns not-found for unknown hashes', () => {
    expect(parseHashRoute('#/does-not-exist')).toEqual({
      route: 'not-found',
      authTab: 'login',
      spaceId: null,
    });
  });

  it('builds hash routes consistently', () => {
    expect(buildHashRoute('home')).toBe('#/');
    expect(buildHashRoute('auth', { authTab: 'register' })).toBe('#/auth/register');
    expect(buildHashRoute('space-detail', { spaceId: 'room 42' })).toBe('#/spaces/room%2042');
    expect(buildHashRoute('space')).toBe('#/my-space');
  });
});
