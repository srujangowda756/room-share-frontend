import { MODES } from '../utils/constants';

export function Navbar({
  currentRoute,
  onNavigate,
  user,
  backendStatus,
  onLogout,
}) {
  const activeMode = MODES.find((item) => item.value === user?.mode);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          type="button"
          className="brand-button"
          onClick={() => onNavigate(user ? 'profile' : 'home')}
        >
          <span className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 10.5L12 3L21 10.5V20C21 20.55 20.55 21 20 21H14.5V14.5H9.5V21H4C3.45 21 3 20.55 3 20V10.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>
            <span className="brand-name">Roomie adda</span>
            <span className="brand-tagline">The app that connects to you</span>
          </span>
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          {!user ? (
            <>
              <button
                type="button"
                className="nav-link"
                aria-current={currentRoute === 'home' ? 'page' : undefined}
                onClick={() => onNavigate('home')}
              >
                Overview
              </button>
              <button
                type="button"
                className="nav-link"
                aria-current={currentRoute === 'auth' ? 'page' : undefined}
                onClick={() => onNavigate('auth')}
              >
                Sign in
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="nav-link"
                aria-current={currentRoute === 'profile' ? 'page' : undefined}
                onClick={() => onNavigate('profile')}
              >
                Profile
              </button>
              <button
                type="button"
                className="nav-link"
                aria-current={currentRoute === 'space' ? 'page' : undefined}
                onClick={() => onNavigate('space')}
              >
                My space
              </button>
              <button
                type="button"
                className="nav-link"
                aria-current={currentRoute === 'admin' ? 'page' : undefined}
                onClick={() => onNavigate('admin')}
              >
                Admin tools
              </button>
            </>
          )}
        </nav>

        <div className="header-actions">
          <span
            className={`pill ${
              backendStatus === 'working'
                ? 'pill-accent'
                : backendStatus === 'error'
                  ? 'pill-danger'
                  : ''
            }`}
            title="Backend health status"
          >
            <span className="pill-dot" aria-hidden="true" />
            {backendStatus === 'working'
              ? 'API connected'
              : backendStatus === 'error'
                ? 'API offline'
                : 'Checking API'}
          </span>

          {user ? (
            <>
              {activeMode ? (
                <span className="pill pill-amber">{activeMode.shortLabel}</span>
              ) : null}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onLogout}
              >
                Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate('auth')}
            >
              Get started
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
