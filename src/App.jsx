import { useEffect, useState } from "react";
import { api } from "./api/client";
import { Navbar } from "./components/Navbar";
import { StatusBanner } from "./components/StatusBanner";
import { AuthProvider } from "./components/AuthProvider";
import { useAuth } from "./hooks/useAuth";
import { AdminPage } from "./pages/AdminPage";
import { AuthPage } from "./pages/AuthPage";
import { LandingPage } from "./pages/LandingPage";
import { MySpacePage } from "./pages/MySpacePage";
import { ProfilePage } from "./pages/ProfilePage";
import "./App.css";

function AppContent() {
  const { user, loading, error, logout } = useAuth();
  const [route, setRoute] = useState("home");
  const [authTab, setAuthTab] = useState("login");
  const [backendStatus, setBackendStatus] = useState("checking");

  useEffect(() => {
    let cancelled = false;
    api
      .getHealth()
      .then((res) => {
        if (!cancelled) {
          setBackendStatus(res?.status === "working" ? "working" : "error");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBackendStatus("error");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function navigate(nextRoute, nextAuthTab = "login") {
    setRoute(nextRoute);
    if (nextRoute === "auth") {
      setAuthTab(nextAuthTab);
    }
  }

  function handleLogout() {
    logout();
    setRoute("home");
  }

  const effectiveRoute = !user
    ? route === "auth"
      ? "auth"
      : "home"
    : route === "home" || route === "auth"
      ? "profile"
      : route;

  return (
    <div className="app-shell">
      <Navbar
        currentRoute={effectiveRoute}
        onNavigate={navigate}
        user={user}
        backendStatus={backendStatus}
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
          <>
            {error ? (
              <div className="container" style={{ marginBottom: 20 }}>
                <StatusBanner tone="error" message={error} />
              </div>
            ) : null}

            {effectiveRoute === "home" ? (
              <LandingPage onNavigate={navigate} />
            ) : null}
            {effectiveRoute === "auth" ? (
              <AuthPage
                key={authTab}
                initialTab={authTab}
                onAuthenticated={() => setRoute("profile")}
              />
            ) : null}
            {effectiveRoute === "profile" && user ? (
              <ProfilePage onNavigate={navigate} />
            ) : null}
            {effectiveRoute === "space" && user ? <MySpacePage /> : null}
            {effectiveRoute === "admin" && user ? <AdminPage /> : null}
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>Roomie adda — Shared spaces &amp; flatmate coordination</span>
          <span>Backend API: http://localhost:8000</span>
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
