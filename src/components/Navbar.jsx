import { MODES } from '../utils/constants';

export function Navbar({
  currentRoute,
  authTab = 'login',
  onNavigate,
  user,
  onLogout,
}) {
  const activeMode = MODES.find((item) => item.value === user?.mode);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          type="button"
          className="brand-button"
          onClick={() => onNavigate(user ? 'spaces' : 'home')}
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
            <span className="brand-name">Roomie-adda</span>
            <span className="brand-tagline">The app that connects to you</span>
          </span>
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          {!user ? (
            <>
              <button
                type="button"
                className="nav-link"
                aria-current={
                  currentRoute === 'auth' && authTab !== 'register' ? 'page' : undefined
                }
                onClick={() => onNavigate('auth', 'login')}
              >
                Log in
              </button>
              <button
                type="button"
                className="nav-link"
                aria-current={
                  currentRoute === 'auth' && authTab === 'register' ? 'page' : undefined
                }
                onClick={() => onNavigate('auth', 'register')}
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="nav-link"
                aria-current={
                  currentRoute === 'spaces' || currentRoute === 'space-detail'
                    ? 'page'
                    : undefined
                }
                onClick={() => onNavigate('spaces')}
              >
                Vacant rooms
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
                aria-current={currentRoute === 'profile' ? 'page' : undefined}
                onClick={() => onNavigate('profile')}
              >
                Profile
              </button>
              {user.role === 'admin' || user.role === 'moderator' ? (
                <button
                  type="button"
                  className="nav-link"
                  aria-current={currentRoute === 'admin' ? 'page' : undefined}
                  onClick={() => onNavigate('admin')}
                >
                  Admin tools
                </button>
              ) : null}
            </>
          )}
        </nav>

        <div className="header-actions">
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
              onClick={() => onNavigate('auth', 'register')}
            >
              Get started
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
