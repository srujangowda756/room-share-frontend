import { TOKEN_STORAGE_KEY } from '../utils/constants';

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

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
  } = options;

  const headers = {};
  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    const token = getStoredToken();
    if (!token) {
      throw new ApiError('Your session has expired. Please sign in again.', 401);
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      `Unable to reach the backend at ${API_BASE_URL}. Make sure the FastAPI server is running on port 8000.`,
      0,
    );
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
    throw new ApiError(extractErrorMessage(parsed, response.status), response.status, parsed);
  }

  return parsed;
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

  createSpace(payload) {
    return request('/spaces', { method: 'POST', body: payload, auth: true });
  },

  getMySpace() {
    return request('/spaces/me', { auth: true });
  },

  updateMySpace(payload) {
    return request('/spaces/me', { method: 'PATCH', body: payload, auth: true });
  },

  updateMySpaceStatus(status) {
    return request('/spaces/me/status', {
      method: 'PATCH',
      body: { status },
      auth: true,
    });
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
