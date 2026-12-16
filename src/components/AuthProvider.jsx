import { useEffect, useState } from 'react';
import {
  ApiError,
  api,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../api/client';
import { AuthContext } from '../hooks/authContext';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));
  const [error, setError] = useState(null);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setError('Your session has expired. Please sign in again.');
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      return;
    }

    let cancelled = false;
    api
      .getMe()
      .then((profile) => {
        if (!cancelled) {
          setUser(profile);
          setError(null);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          setStoredToken(null);
          setUser(null);
        } else {
          setError(err.message || 'Unable to load your profile.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function login(credentials) {
    setError(null);
    await api.loginUser(credentials);
    const profile = await api.getMe();
    setUser(profile);
    return profile;
  }

  async function register(payload) {
    setError(null);
    await api.registerUser(payload);
    await api.loginUser({ email: payload.email, password: payload.password });
    const profile = await api.getMe();
    setUser(profile);
    return profile;
  }

  async function refreshUser() {
    const profile = await api.getMe();
    setUser(profile);
    return profile;
  }

  function logout() {
    setStoredToken(null);
    setUser(null);
    setError(null);
  }

  function clearError() {
    setError(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        error,
        clearError,
        login,
        register,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
