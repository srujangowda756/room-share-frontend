import {
  MY_SPACE_STORAGE_KEY,
  TOKEN_STORAGE_KEY,
} from '../utils/constants';
import { SAMPLE_SPACES, buildNormalizedSpace } from '../utils/sampleSpaces';

const RAW_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '');
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');
const DEFAULT_REQUEST_TIMEOUT_MS = 15000;

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

function notifyUnauthorized() {
  setStoredToken(null);
  if (unauthorizedHandler) {
    unauthorizedHandler();
  }
}

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export function resolveAssetUrl(pathOrUrl) {
  if (!pathOrUrl) return null;
  if (/^https?:\/\//i.test(pathOrUrl) || pathOrUrl.startsWith('blob:')) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${API_BASE_URL}${normalized}`;
}

function extractErrorMessage(payload, status) {
  if (!payload) {
    return `Request failed with status ${status}.`;
  }
  if (typeof payload === 'string') {
    return payload;
  }
  if (typeof payload.detail === 'string') {
    return payload.detail;
  }
  if (Array.isArray(payload.detail) && payload.detail.length > 0) {
    return payload.detail
      .map((entry) => {
        const loc = Array.isArray(entry.loc) ? entry.loc.slice(1).join('.') : '';
        return loc ? `${loc}: ${entry.msg}` : entry.msg;
      })
      .join('; ');
  }
  if (typeof payload.message === 'string') {
    return payload.message;
  }
  return `Request failed with status ${status}.`;
}

async function request(path, options = {}) {
  const {
    method = 'GET',
    body,
    auth = false,
    isFormData = false,
    expectBlob = false,
    timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
  } = options;

  const headers = {};
  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    const token = getStoredToken();
    if (!token) {
      notifyUnauthorized();
      throw new ApiError('Your session has expired. Please sign in again.', 401);
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      signal: controller.signal,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new ApiError('The request timed out. Please try again.', 408);
    }
    const devHint = import.meta.env.DEV
      ? `Unable to reach the backend at ${API_BASE_URL || 'current origin'}. Make sure the API server is running.`
      : 'Unable to reach the server. Please check your connection and try again.';
    throw new ApiError(devHint, 0);
  } finally {
    clearTimeout(timeoutId);
  }

  if (expectBlob && response.ok) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      return response.json();
    }
    return response.blob();
  }

  const text = await response.text();
  let parsed = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }

  if (!response.ok) {
    if (auth && response.status === 401) {
      notifyUnauthorized();
    }
    throw new ApiError(extractErrorMessage(parsed, response.status), response.status, parsed);
  }

  return parsed;
}

function isUnimplementedRouteError(err) {
  if (!(err instanceof ApiError)) return false;
  if (err.status === 405) return true;
  if (err.status === 404) {
    const detail = typeof err.details?.detail === 'string' ? err.details.detail.toLowerCase() : '';
    return detail === 'not found' || detail === '';
  }
  return false;
}

function readStoredMySpace() {
  try {
    const raw = window.localStorage.getItem(MY_SPACE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStoredMySpace(space) {
  try {
    if (space) {
      window.localStorage.setItem(MY_SPACE_STORAGE_KEY, JSON.stringify(space));
    } else {
      window.localStorage.removeItem(MY_SPACE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

function getMergedFallbackSpaces() {
  const mySpace = readStoredMySpace();
  if (!mySpace) {
    return SAMPLE_SPACES;
  }
  const withoutDuplicate = SAMPLE_SPACES.filter((item) => item.id !== mySpace.id);
  return [mySpace, ...withoutDuplicate];
}

export const api = {
  getHealth() {
    return request('/health');
  },

  registerUser(payload) {
    return request('/user/register', { method: 'POST', body: payload });
  },

  async loginUser(payload) {
    const data = await request('/user/login', { method: 'POST', body: payload });
    const token = data?.access_token || data?.token || data?.data?.access_token;
    if (!token || typeof token !== 'string') {
      throw new ApiError('Login succeeded, but no access token was returned by the server.', 500, data);
    }
    setStoredToken(token);
    return data;
  },

  getMe() {
    return request('/user/me', { auth: true });
  },

  updateMe(payload) {
    return request('/user/me', { method: 'PATCH', body: payload, auth: true });
  },

  updateMode(mode) {
    return request('/user/me/mode', {
      method: 'PATCH',
      body: { mode },
      auth: true,
    });
  },

  uploadPhoto(file) {
    const formData = new FormData();
    formData.append('file', file);
    return request('/user/me/photo', {
      method: 'PUT',
      body: formData,
      auth: true,
      isFormData: true,
    });
  },

  async listSpaces() {
    try {
      const data = await request('/spaces', { auth: true });
      const items = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [];
      return { items, source: 'live' };
    } catch (err) {
      if (import.meta.env.DEV && isUnimplementedRouteError(err)) {
        return { items: getMergedFallbackSpaces(), source: 'demo' };
      }
      throw err;
    }
  },

  async getSpaceById(spaceId) {
    try {
      const space = await request(`/spaces/${encodeURIComponent(spaceId)}`, { auth: true });
      return { space, source: 'live' };
    } catch (err) {
      if (import.meta.env.DEV && isUnimplementedRouteError(err)) {
        const match = getMergedFallbackSpaces().find((item) => item.id === spaceId);
        if (!match) {
          throw new ApiError('Space not found.', 404);
        }
        return { space: match, source: 'demo' };
      }
      throw err;
    }
  },

  async createSpace(payload, hostUser = null) {
    try {
      const saved = await request('/spaces', { method: 'POST', body: payload, auth: true });
      return { ...saved, _source: 'live' };
    } catch (err) {
      if (import.meta.env.DEV && isUnimplementedRouteError(err)) {
        const localSpace = buildNormalizedSpace(payload, null, hostUser);
        writeStoredMySpace(localSpace);
        return { ...localSpace, _source: 'demo' };
      }
      throw err;
    }
  },

  async getMySpace() {
    try {
      const space = await request('/spaces/me', { auth: true });
      return { ...space, _source: 'live' };
    } catch (err) {
      if (import.meta.env.DEV && isUnimplementedRouteError(err)) {
        const localSpace = readStoredMySpace();
        if (localSpace) {
          return { ...localSpace, _source: 'demo' };
        }
        throw new ApiError('No space created yet.', 404);
      }
      throw err;
    }
  },

  async updateMySpace(payload, hostUser = null) {
    try {
      const saved = await request('/spaces/me', { method: 'PATCH', body: payload, auth: true });
      return { ...saved, _source: 'live' };
    } catch (err) {
      if (import.meta.env.DEV && isUnimplementedRouteError(err)) {
        const existing = readStoredMySpace();
        const localSpace = buildNormalizedSpace(payload, existing, hostUser);
        writeStoredMySpace(localSpace);
        return { ...localSpace, _source: 'demo' };
      }
      throw err;
    }
  },

  async updateMySpaceStatus(status) {
    try {
      const saved = await request('/spaces/me/status', {
        method: 'PATCH',
        body: { status },
        auth: true,
      });
      return { ...saved, _source: 'live' };
    } catch (err) {
      if (import.meta.env.DEV && isUnimplementedRouteError(err)) {
        const existing = readStoredMySpace();
        if (!existing) {
          throw new ApiError('Create a space before updating status.', 404);
        }
        const updated = { ...existing, status };
        writeStoredMySpace(updated);
        return { ...updated, _source: 'demo' };
      }
      throw err;
    }
  },

  verifyAdminUser(userId, reason = null) {
    return request(`/admin/users/${encodeURIComponent(userId)}/verify`, {
      method: 'POST',
      body: { reason },
      auth: true,
    });
  },

  blockAdminUser(userId, reason = null) {
    return request(`/admin/users/${encodeURIComponent(userId)}/block`, {
      method: 'POST',
      body: { reason },
      auth: true,
    });
  },

  unblockAdminUser(userId, reason = null) {
    return request(`/admin/users/${encodeURIComponent(userId)}/unblock`, {
      method: 'POST',
      body: { reason },
      auth: true,
    });
  },

  removeAdminUserPhoto(userId, reason = null) {
    return request(`/admin/users/${encodeURIComponent(userId)}/photo/remove`, {
      method: 'POST',
      body: { reason },
      auth: true,
    });
  },

  viewAdminUserPhoto(userId) {
    return request(`/admin/users/${encodeURIComponent(userId)}/photo`, {
      method: 'GET',
      auth: true,
      expectBlob: true,
    });
  },
};
