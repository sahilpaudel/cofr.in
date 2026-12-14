import React from 'react';
import PublicShell from './PublicShell.jsx';
import LandingPage from '../views/LandingPage.jsx';
import AboutView from '../views/AboutView.jsx';
import PrivacyView from '../views/PrivacyView.jsx';
import TermsView from '../views/TermsView.jsx';
import NetWorthGuideView from '../views/guides/NetWorthGuideView.jsx';
import CasImportGuideView from '../views/guides/CasImportGuideView.jsx';
import StatementAnalyzerGuideView from '../views/guides/StatementAnalyzerGuideView.jsx';
import ExpenseSubscriptionGuideView from '../views/guides/ExpenseSubscriptionGuideView.jsx';

export default function PublicRouter({ path }) {
  const normalized = path.replace(/\/$/, '') || '/';

  if (normalized === '/about') {
    return (
      <PublicShell currentPath={normalized}>
        <AboutView onNavigate={(v) => { window.location.href = v === 'dashboard' ? '/dashboard' : `/${v}`; }} />
      </PublicShell>
    );
  }
  if (normalized === '/privacy') {
    return <PublicShell currentPath={normalized}><PrivacyView /></PublicShell>;
  }
  if (normalized === '/terms') {
    return <PublicShell currentPath={normalized}><TermsView /></PublicShell>;
  }
  if (normalized === '/net-worth-tracker') {
    return <PublicShell currentPath={normalized}><NetWorthGuideView /></PublicShell>;
  }
  if (normalized === '/cas-import') {
    return <PublicShell currentPath={normalized}><CasImportGuideView /></PublicShell>;
  }
  if (normalized === '/statement-analyzer') {
    return <PublicShell currentPath={normalized}><StatementAnalyzerGuideView /></PublicShell>;
  }
  if (normalized === '/expense-subscription-tracker') {
    return <PublicShell currentPath={normalized}><ExpenseSubscriptionGuideView /></PublicShell>;
  }

  return <LandingPage />;
}
