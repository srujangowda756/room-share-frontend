import { useState } from 'react';
import { StatusBanner } from '../components/StatusBanner';
import { useAuth } from '../hooks/useAuth';
import {
  DIET_OPTIONS,
  GENDER_OPTIONS,
  OCCUPATION_OPTIONS,
} from '../utils/constants';

export function AuthPage({ initialTab = 'login', redirectNotice = '', onAuthenticated }) {
  const { login, register } = useAuth();
  const [tab, setTab] = useState(initialTab);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });

  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    gender: '',
    diet: '',
    occupation_category: '',
    occupation_text: '',
    hometown_city: '',
  });

  async function handleLoginSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await login({
        email: loginForm.email.trim(),
        password: loginForm.password,
      });
      onAuthenticated();
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegisterSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    const payload = {
      name: registerForm.name.trim(),
      email: registerForm.email.trim(),
      phone: registerForm.phone.trim(),
      password: registerForm.password,
      gender: registerForm.gender || null,
      diet: registerForm.diet || null,
      occupation_category: registerForm.occupation_category || null,
      occupation_text: registerForm.occupation_text.trim() || null,
      hometown_city: registerForm.hometown_city.trim() || null,
    };

    try {
      await register(payload);
      onAuthenticated();
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container auth-wrapper">
      <div className="card stack-md">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h1 className="page-title">
              {tab === 'login' ? 'Sign in' : 'Create account'}
            </h1>
            <p className="field-hint">
              {tab === 'login'
                ? 'Access vacant rooms, your profile, and shared space ledger.'
                : 'Join Roomie-adda to browse vacant rooms or host flatmates.'}
            </p>
          </div>

          <div className="segmented" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              aria-pressed={tab === 'login'}
              className="segmented-btn"
              onClick={() => {
                setTab('login');
                setError('');
                setSuccess('');
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              aria-pressed={tab === 'register'}
              className="segmented-btn"
              onClick={() => {
                setTab('register');
                setError('');
                setSuccess('');
              }}
            >
              Register
            </button>
          </div>
        </div>

        <StatusBanner tone="info" message={redirectNotice} />
        <StatusBanner tone="error" message={error} onDismiss={() => setError('')} />
        <StatusBanner tone="success" message={success} onDismiss={() => setSuccess('')} />

        {tab === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="stack-md">
            <div className="field">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                className="input"
                value={loginForm.email}
                onChange={(event) =>
                  setLoginForm((prev) => ({ ...prev, email: event.target.value }))
                }
              />
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                className="input"
                value={loginForm.password}
                onChange={(event) =>
                  setLoginForm((prev) => ({ ...prev, password: event.target.value }))
                }
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign in'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="form-grid">
            <div className="field">
              <label htmlFor="reg-name">Full name</label>
              <input
                id="reg-name"
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                className="input"
                value={registerForm.name}
                onChange={(event) =>
                  setRegisterForm((prev) => ({ ...prev, name: event.target.value }))
                }
              />
            </div>

            <div className="field">
              <label htmlFor="reg-phone">Phone</label>
              <input
                id="reg-phone"
                type="tel"
                required
                autoComplete="tel"
                className="input"
                value={registerForm.phone}
                onChange={(event) =>
                  setRegisterForm((prev) => ({ ...prev, phone: event.target.value }))
                }
              />
            </div>

            <div className="field">
              <label htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                className="input"
                value={registerForm.email}
                onChange={(event) =>
                  setRegisterForm((prev) => ({ ...prev, email: event.target.value }))
                }
              />
            </div>

            <div className="field">
              <label htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                className="input"
                value={registerForm.password}
                onChange={(event) =>
                  setRegisterForm((prev) => ({ ...prev, password: event.target.value }))
                }
              />
              <span className="field-hint">At least 8 characters</span>
            </div>

            <div className="field">
              <label htmlFor="reg-gender">Gender (optional)</label>
              <select
                id="reg-gender"
                className="select"
                value={registerForm.gender}
                onChange={(event) =>
                  setRegisterForm((prev) => ({ ...prev, gender: event.target.value }))
                }
              >
                <option value="">Prefer not to say</option>
                {GENDER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="reg-diet">Diet (optional)</label>
              <select
                id="reg-diet"
                className="select"
                value={registerForm.diet}
                onChange={(event) =>
                  setRegisterForm((prev) => ({ ...prev, diet: event.target.value }))
                }
              >
                <option value="">Select diet</option>
                {DIET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="reg-occ-cat">Occupation category (optional)</label>
              <select
                id="reg-occ-cat"
                className="select"
                value={registerForm.occupation_category}
                onChange={(event) =>
                  setRegisterForm((prev) => ({
                    ...prev,
                    occupation_category: event.target.value,
                  }))
                }
              >
                <option value="">Select occupation</option>
                {OCCUPATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="reg-hometown">Hometown city (optional)</label>
              <input
                id="reg-hometown"
                type="text"
                maxLength={100}
                className="input"
                value={registerForm.hometown_city}
                onChange={(event) =>
                  setRegisterForm((prev) => ({
                    ...prev,
                    hometown_city: event.target.value,
                  }))
                }
              />
            </div>

            <div className="field field-full">
              <label htmlFor="reg-occ-text">Role or college details (optional)</label>
              <input
                id="reg-occ-text"
                type="text"
                maxLength={200}
                className="input"
                placeholder="e.g. Software engineer in Indiranagar"
                value={registerForm.occupation_text}
                onChange={(event) =>
                  setRegisterForm((prev) => ({
                    ...prev,
                    occupation_text: event.target.value,
                  }))
                }
              />
            </div>

            <div className="form-actions field-full">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Creating account...' : 'Create account'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
