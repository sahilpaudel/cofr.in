import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import LockScreen from './components/LockScreen.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import LandingPage from './views/LandingPage.jsx';
import AboutView from './views/AboutView.jsx';
import PrivacyView from './views/PrivacyView.jsx';
import TermsView from './views/TermsView.jsx';
import { tryRestoreSession, isVaultInitialized } from './lib/vault.js';
import { migrateStorage } from './lib/migrate.js';
import { applyRouteSeo } from './lib/seo.js';
import { buildErrorMailto } from './lib/errorReport.js';
import './styles/global.css';

// Runs synchronously before React renders — safe because vault reads happen later.
migrateStorage();

// Apply saved theme immediately so public pages respect the user's preference.
document.documentElement.dataset.theme = localStorage.getItem('theme') || 'dark';

// Routes that render without a PIN.
const PUBLIC_PATHS = new Set(['/', '/about', '/privacy', '/terms']);

function PublicShell({ currentPath, children }) {
  const linkStyle = (target) => ({
    fontSize: 12,
    color: currentPath === target ? 'var(--text)' : 'var(--text-faint)',
    textDecoration: 'none',
    fontWeight: currentPath === target ? 500 : 400,
  });

  return (
    <div style={{ height: '100%', overflowY: 'auto', WebkitOverflowScrolling: 'touch', background: 'var(--ink)', color: 'var(--text)', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 28px', borderBottom: '1px solid var(--line)',
      }}>
        <a href="/" style={{ fontFamily: 'Fraunces, serif', fontSize: 20, letterSpacing: '-0.03em', textDecoration: 'none', color: 'var(--text)' }}>
          Coffer
        </a>
        <nav aria-label="Primary" style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <a href="/about" style={linkStyle('/about')}>About</a>
          <a href="/privacy" style={linkStyle('/privacy')}>Privacy</a>
          <a href="/terms" style={linkStyle('/terms')}>Terms</a>
          <a
            href="/dashboard"
            rel="nofollow"
            style={{
              fontSize: 12, fontWeight: 500,
              padding: '6px 12px', borderRadius: 8,
              border: '1px solid var(--line)',
              color: 'var(--text)', textDecoration: 'none',
            }}
          >
            Open app →
          </a>
        </nav>
      </header>
      <main style={{ padding: '0 24px', flex: 1 }}>
        {children}
      </main>
      <footer style={{
        textAlign: 'center', padding: '24px',
        borderTop: '1px solid var(--line)',
        fontSize: 11, color: 'var(--text-faint)',
        display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', opacity: 0.7,
      }}>
        <span>© {new Date().getFullYear()} Coffer</span>
        <span style={{ color: 'var(--line)' }}>·</span>
        <a href="/" style={{ color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}>Home</a>
        <span style={{ color: 'var(--line)' }}>·</span>
        <a href="/about" style={{ color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}>About</a>
        <span style={{ color: 'var(--line)' }}>·</span>
        <a href="/privacy" style={{ color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}>Privacy</a>
        <span style={{ color: 'var(--line)' }}>·</span>
        <a href="/terms" style={{ color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}>Terms</a>
        <span style={{ color: 'var(--line)' }}>·</span>
        <a href={buildErrorMailto()} style={{ color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}>Report an error</a>
      </footer>
    </div>
  );
}

function Root() {
  const path = window.location.pathname.replace(/\/$/, '') || '/';

  useEffect(() => {
    if (PUBLIC_PATHS.has(path)) applyRouteSeo(path);
  }, [path]);

  // ── Public routes — no lock screen ──────────────────────────────────────
  if (PUBLIC_PATHS.has(path)) {
    if (path === '/about') {
      return (
        <PublicShell currentPath={path}>
          <AboutView onNavigate={(v) => { window.location.href = v === 'dashboard' ? '/dashboard' : `/${v}`; }} />
        </PublicShell>
      );
    }
    if (path === '/privacy') return <PublicShell currentPath={path}><PrivacyView /></PublicShell>;
    if (path === '/terms')   return <PublicShell currentPath={path}><TermsView /></PublicShell>;
    return <LandingPage />;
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
    return <LockScreen onUnlock={() => setUnlocked(true)} />;
  }

  return <App />;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <Root />
    </ErrorBoundary>
  </React.StrictMode>
);
