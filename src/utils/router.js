/**
 * Parse window.location.hash into a structured route state.
 */
export function parseHashRoute(hash = window.location.hash) {
  const cleaned = (hash || '').replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { route: 'home', authTab: 'login', spaceId: null };
  }

  const parts = cleaned.split('/').filter(Boolean);
  const head = parts[0];

  if (head === 'auth') {
    return {
      route: 'auth',
      authTab: parts[1] === 'register' ? 'register' : 'login',
      spaceId: null,
    };
  }

  if (head === 'spaces') {
    if (parts[1]) {
      return {
        route: 'space-detail',
        authTab: 'login',
        spaceId: decodeURIComponent(parts.slice(1).join('/')),
      };
    }
    return { route: 'spaces', authTab: 'login', spaceId: null };
  }

  if (head === 'my-space' || head === 'space') {
    return { route: 'space', authTab: 'login', spaceId: null };
  }

  if (head === 'profile') {
    return { route: 'profile', authTab: 'login', spaceId: null };
  }

  if (head === 'admin') {
    return { route: 'admin', authTab: 'login', spaceId: null };
  }

  return { route: 'not-found', authTab: 'login', spaceId: null };
}

export const PROTECTED_ROUTES = new Set([
  'spaces',
  'space-detail',
  'space',
  'profile',
  'admin',
]);

/**
 * Build a hash string for a given route and optional parameters.
 */
export function buildHashRoute(route, options = {}) {
  if (route === 'auth') {
    return options.authTab === 'register' ? '#/auth/register' : '#/auth';
  }
  if (route === 'spaces') {
    return '#/spaces';
  }
  if (route === 'space-detail' && options.spaceId) {
    return `#/spaces/${encodeURIComponent(options.spaceId)}`;
  }
  if (route === 'space') {
    return '#/my-space';
  }
  if (route === 'profile') {
    return '#/profile';
  }
  if (route === 'admin') {
    return '#/admin';
  }
  return '#/';
}
