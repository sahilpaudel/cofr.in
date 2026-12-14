import React, { useEffect, useState } from 'react';
import { REPO_URL } from '../lib/seo.js';
import { SUPPORT_EMAIL, buildErrorMailto } from '../lib/errorReport.js';

const NAV_LINKS = [
  { href: '/net-worth-tracker', label: 'Net Worth' },
  { href: '/cas-import', label: 'CAS Import' },
  { href: '/statement-analyzer', label: 'Statements' },
  { href: '/about', label: 'About' },
];

const FOOTER_GROUPS = [
  {
    heading: 'Guides',
    links: [
      { href: '/net-worth-tracker', label: 'Net Worth & Family Tracker' },
      { href: '/cas-import', label: 'CDSL & NSDL CAS Import' },
      { href: '/statement-analyzer', label: 'PDF Statement Analyzer' },
      { href: '/expense-subscription-tracker', label: 'Expenses, Splits & Subscriptions' },
    ],
  },
  {
    heading: 'Product',
    links: [
      { href: '/', label: 'Home' },
      { href: '/about', label: 'Architecture & FAQ' },
      { href: '/about#faq', label: 'Security FAQ' },
      { href: '/dashboard', label: 'Open App', nofollow: true },
    ],
  },
  {
    heading: 'Legal & Source',
    links: [
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/terms', label: 'Terms of Service' },
      { href: REPO_URL, label: 'GitHub (MIT)', external: true },
    ],
  },
];

export default function PublicShell({ currentPath, children, fullBleed = false }) {
  const [mailtoHref, setMailtoHref] = useState(`mailto:${SUPPORT_EMAIL}`);
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setMailtoHref(buildErrorMailto());
    setYear(new Date().getFullYear());
  }, [currentPath]);

  const linkStyle = (target) => ({
    fontSize: 12,
    color: currentPath === target ? 'var(--text)' : 'var(--text-faint)',
    textDecoration: 'none',
    fontWeight: currentPath === target ? 500 : 400,
    whiteSpace: 'nowrap',
  });

  return (
    <div style={{
      height: '100%',
      overflowY: 'auto',
      WebkitOverflowScrolling: 'touch',
      background: 'var(--ink)',
      color: 'var(--text)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <header style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        flexWrap: 'wrap',
        padding: '18px 28px',
        borderBottom: '1px solid var(--line)',
      }}>
        <a
          href="/"
          style={{
            fontFamily: 'Fraunces, serif',
            fontSize: 21,
            letterSpacing: '-0.03em',
            textDecoration: 'none',
            color: 'var(--text)',
          }}
        >
          Coffer
        </a>
        <nav aria-label="Primary" style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href} style={linkStyle(item.href)}>
              {item.label}
            </a>
          ))}
          <a
            href="/dashboard"
            rel="nofollow"
            style={{
              fontSize: 12,
              fontWeight: 500,
              padding: '6px 12px',
              borderRadius: 8,
              border: '1px solid var(--line)',
              color: 'var(--text)',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            Open app →
          </a>
        </nav>
      </header>

      <main style={fullBleed ? { flex: 1 } : { padding: '0 24px', flex: 1 }}>
        {children}
      </main>

      <footer style={{
        padding: '36px 24px 28px',
        borderTop: '1px solid var(--line)',
        fontSize: 12,
        color: 'var(--text-faint)',
      }}>
        <div style={{ maxWidth: 920, margin: '0 auto' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: 24,
            marginBottom: 28,
            textAlign: 'left',
          }}>
            <div>
              <div style={{ fontFamily: 'Fraunces, serif', fontSize: 18, color: 'var(--text)', marginBottom: 8 }}>
                Coffer
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-faint)', lineHeight: 1.6, margin: 0, maxWidth: 230 }}>
                Free, open-source, on-device wealth management platform. AES-256-GCM encrypted in your browser with zero servers.
              </p>
            </div>

            {FOOTER_GROUPS.map((group) => (
              <div key={group.heading}>
                <div style={{
                  fontSize: 10,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: 'var(--text-dim)',
                  marginBottom: 10,
                }}>
                  {group.heading}
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        rel={link.external ? 'noopener noreferrer' : link.nofollow ? 'nofollow' : undefined}
                        target={link.external ? '_blank' : undefined}
                        style={{ color: 'var(--text-faint)', textDecoration: 'none', fontSize: 12 }}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                  {group.heading === 'Legal & Source' && (
                    <li>
                      <a href={mailtoHref} style={{ color: 'var(--text-faint)', textDecoration: 'none', fontSize: 12 }}>
                        Report an error
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </div>

          <div style={{
            paddingTop: 18,
            borderTop: '1px solid var(--line)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            fontSize: 11,
            opacity: 0.75,
          }}>
            <span>© {year} Coffer · MIT Licence</span>
            <span>Built in India 💚 for the world</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
