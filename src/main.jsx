import React, { Suspense, lazy, useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import PublicRouter from './components/PublicRouter.jsx';

const App = lazy(() => import('./App.jsx'));
const LockScreen = lazy(() => import('./components/LockScreen.jsx'));
import { tryRestoreSession, isVaultInitialized } from './lib/vault.js';
import { migrateStorage } from './lib/migrate.js';
import { PUBLIC_PATHS, applyRouteSeo } from './lib/seo.js';
import './styles/global.css';

// Runs synchronously before React renders — safe because vault reads happen later.
migrateStorage();

// Apply saved theme immediately so public pages respect the user's preference.
document.documentElement.dataset.theme = localStorage.getItem('theme') || 'dark';

function Root() {
  const path = window.location.pathname.replace(/\/$/, '') || '/';

  useEffect(() => {
    if (PUBLIC_PATHS.has(path)) applyRouteSeo(path);
  }, [path]);

  // ── Public routes — no lock screen ──────────────────────────────────────
  if (PUBLIC_PATHS.has(path)) {
    return <PublicRouter path={path} />;
  }

  // ── Protected routes — require vault unlock ──────────────────────────────
  return <ProtectedApp />;
}

function ProtectedApp() {
  // null = still checking session, false = locked, true = unlocked
  const [unlocked, setUnlocked] = useState(null);

  useEffect(() => {
    applyRouteSeo(window.location.pathname, 'dashboard');
    if (!isVaultInitialized()) {
      setUnlocked(false);
      return;
    }
    tryRestoreSession().then(ok => setUnlocked(ok));
  }, []);

  // Brief blank while the async session check runs (usually < 100ms)
  if (unlocked === null) return null;

  if (!unlocked) {
    return (
      <Suspense fallback={null}>
        <LockScreen onUnlock={() => setUnlocked(true)} />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={null}>
      <App />
    </Suspense>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <Root />
    </ErrorBoundary>
  </React.StrictMode>
);
