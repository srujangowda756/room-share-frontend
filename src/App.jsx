import { Suspense, lazy, useEffect, useState } from 'react';
import { AuthProvider } from './components/AuthProvider';
import { Navbar } from './components/Navbar';
import { StatusBanner } from './components/StatusBanner';
import { useAuth } from './hooks/useAuth';
import { LandingPage } from './pages/LandingPage';
import { PROTECTED_ROUTES, buildHashRoute, parseHashRoute } from './utils/router';
import './App.css';

const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((mod) => ({ default: mod.AuthPage })),
);
const VacantRoomsPage = lazy(() =>
  import('./pages/VacantRoomsPage').then((mod) => ({ default: mod.VacantRoomsPage })),
);
const RoomDetailPage = lazy(() =>
  import('./pages/RoomDetailPage').then((mod) => ({ default: mod.RoomDetailPage })),
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((mod) => ({ default: mod.ProfilePage })),
);
const MySpacePage = lazy(() =>
  import('./pages/MySpacePage').then((mod) => ({ default: mod.MySpacePage })),
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((mod) => ({ default: mod.AdminPage })),
);

function RouteLoadingCard() {
  return (
    <div className="container">
      <div className="card">
        <p>Loading view...</p>
      </div>
    </div>
  );
}

function AppContent() {
  const { user, loading, error, clearError, logout } = useAuth();
  const [routeState, setRouteState] = useState(() => parseHashRoute());
  const [postAuthRoute, setPostAuthRoute] = useState(null);

  useEffect(() => {
    function handleHashChange() {
      setRouteState(parseHashRoute());
    }

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  function navigate(nextRoute, options = {}) {
    const normalizedOptions =
      typeof options === 'string' ? { authTab: options } : options;
    const nextState = {
      route: nextRoute,
      authTab: normalizedOptions.authTab || 'login',
      spaceId: normalizedOptions.spaceId || null,
    };

    if (nextRoute === 'auth' && !user && PROTECTED_ROUTES.has(routeState.route)) {
      setPostAuthRoute(routeState);
    } else if (nextRoute !== 'auth') {
      setPostAuthRoute(null);
    }

    const nextHash = buildHashRoute(nextRoute, nextState);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRouteState(nextState);
  }

  function handleAuthenticated() {
    const target =
      postAuthRoute ||
      (PROTECTED_ROUTES.has(routeState.route) ? routeState : { route: 'spaces' });
    setPostAuthRoute(null);
    navigate(target.route, target);
  }

  function handleLogout() {
    setPostAuthRoute(null);
    logout();
    navigate('home');
  }

  const isRedirectedToAuth = !user && PROTECTED_ROUTES.has(routeState.route);

  const effectiveRoute = !user
    ? routeState.route === 'not-found'
      ? 'not-found'
      : routeState.route === 'auth' || isRedirectedToAuth
        ? 'auth'
        : 'home'
    : routeState.route === 'home' || routeState.route === 'auth'
      ? 'spaces'
      : routeState.route;

  const isAdmin = user?.role === 'admin' || user?.role === 'moderator';

  return (
    <div className="app-shell">
      <Navbar
        currentRoute={effectiveRoute}
        authTab={routeState.authTab}
        onNavigate={navigate}
        user={user}
        onLogout={handleLogout}
      />

      <main className="app-main">
        {loading ? (
          <div className="container">
            <div className="card">
              <p>Restoring your session...</p>
            </div>
          </div>
        ) : (
          <Suspense fallback={<RouteLoadingCard />}>
            {error ? (
              <div className="container" style={{ marginBottom: 20 }}>
                <StatusBanner tone="error" message={error} onDismiss={clearError} />
              </div>
            ) : null}

            {effectiveRoute === 'home' ? (
              <LandingPage onNavigate={navigate} />
            ) : null}

            {effectiveRoute === 'auth' ? (
              <AuthPage
                key={routeState.authTab}
                initialTab={routeState.authTab}
                redirectNotice={
                  isRedirectedToAuth
                    ? 'Sign in or create an account to view that page.'
                    : ''
                }
                onAuthenticated={handleAuthenticated}
              />
            ) : null}

            {effectiveRoute === 'spaces' && user ? (
              <VacantRoomsPage
                onSelectSpace={(spaceId) => navigate('space-detail', { spaceId })}
                onNavigate={navigate}
              />
            ) : null}

            {effectiveRoute === 'space-detail' && user ? (
              <RoomDetailPage
                key={routeState.spaceId}
                spaceId={routeState.spaceId}
                onBack={() => navigate('spaces')}
                onNavigate={navigate}
              />
            ) : null}

            {effectiveRoute === 'profile' && user ? (
              <ProfilePage onNavigate={navigate} />
            ) : null}

            {effectiveRoute === 'space' && user ? <MySpacePage /> : null}

            {effectiveRoute === 'admin' && user ? (
              isAdmin ? (
                <AdminPage />
              ) : (
                <div className="container">
                  <StatusBanner
                    tone="error"
                    message="Admin tools require an admin or moderator role."
                  />
                </div>
              )
            ) : null}

            {effectiveRoute === 'not-found' ? (
              <div className="container">
                <section className="card stack-md">
                  <h1 className="page-title">Page not found</h1>
                  <p className="page-subtitle">
                    The link you followed does not match any page in Roomie-adda.
                  </p>
                  <div className="form-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => navigate(user ? 'spaces' : 'home')}
                    >
                      {user ? 'Browse vacant rooms' : 'Back to home'}
                    </button>
                  </div>
                </section>
              </div>
            ) : null}
          </Suspense>
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>Roomie-adda — Shared spaces &amp; flatmate coordination</span>
          <span>Transparent monthly splits · Built for shared living</span>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
