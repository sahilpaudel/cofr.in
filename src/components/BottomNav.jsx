import React, { useState } from 'react';
import { Icon } from '../icons/Icon.jsx';
import { CURRENCIES, useCurrency } from '../lib/currency.jsx';
import ModalShell from './ModalShell.jsx';

const PRIMARY_LEFT = [
  { k: 'dashboard', label: 'Overview', icon: 'pie' },
  { k: 'accounts',  label: 'Accounts', icon: 'bank' },
];

const MORE_VIEWS = new Set(['expenses', 'subscriptions', 'insurance', 'goals', 'import', 'about']);

const MORE_ITEMS = [
  { k: 'expenses',      label: 'Expenses & Splits', desc: 'Daily spending and shared IOUs',     icon: 'wallet',  color: 'var(--accent-text)' },
  { k: 'subscriptions', label: 'Subscriptions',     desc: 'Recurring bills and renewals',       icon: 'repeat',  color: '#38bdf8' },
  { k: 'insurance',     label: 'Insurance',         desc: 'Policies, cover, and renewals',      icon: 'shield',  color: 'var(--positive)' },
  { k: 'goals',         label: 'Goals',             desc: 'Savings targets linked to assets',   icon: 'target',  color: '#f59e0b' },
  { k: 'import',        label: 'Import CAS',        desc: 'Consolidated mutual fund & demat',   icon: 'upload',  color: 'var(--positive)' },
  { k: 'about',         label: 'About Coffer',      desc: 'Security, FAQ, and local storage',   icon: 'info',    color: 'var(--text-dim)' },
];

export default function BottomNav({ view, setView, onAdd, onReportError }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const { code: currencyCode, setCurrency } = useCurrency();

  const isActive = (k) => k === view || (k === 'statements' && view === 'statement');
  const isMoreActive = MORE_VIEWS.has(view);

  const go = (k) => {
    setMoreOpen(false);
    setView(k);
  };

  return (
    <>
      <nav className="bottom-nav">
        {PRIMARY_LEFT.map((tab) => (
          <button
            key={tab.k}
            id={`tour-bnav-${tab.k}`}
            className={`bottom-nav-item ${isActive(tab.k) ? 'active' : ''}`}
            onClick={() => go(tab.k)}
          >
            <Icon name={tab.icon} size={21} stroke={1.4} />
            {tab.label}
          </button>
        ))}

        <button id="tour-add-mobile" className="bottom-nav-fab" onClick={onAdd} aria-label="Add account">
          <Icon name="plus" size={18} stroke={2} />
        </button>

        <button
          id="tour-bnav-statements"
          className={`bottom-nav-item ${isActive('statements') ? 'active' : ''}`}
          onClick={() => go('statements')}
        >
          <Icon name="file-text" size={21} stroke={1.4} />
          Statements
        </button>

        <button
          className={`bottom-nav-item ${isMoreActive ? 'active' : ''}`}
          onClick={() => setMoreOpen(true)}
        >
          <Icon name="grid" size={21} stroke={1.4} />
          More
        </button>
      </nav>

      {moreOpen && (
        <ModalShell onClose={() => setMoreOpen(false)} maxWidth={440}>
          <div className="modal-header" style={{ justifyContent: 'space-between' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 4 }}>Navigate</div>
              <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 22, letterSpacing: '-0.02em', margin: 0 }}>
                More
              </h2>
            </div>
            <button onClick={() => setMoreOpen(false)} aria-label="Close" style={{ color: 'var(--text-dim)', padding: 4 }}>
              <Icon name="close" size={16} stroke={1.6} />
            </button>
          </div>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 28 }}>
            {MORE_ITEMS.map((item) => {
              const active = view === item.k;
              return (
                <button
                  key={item.k}
                  onClick={() => go(item.k)}
                  className="type-btn"
                  style={{
                    borderColor: active ? 'var(--accent-text)' : 'var(--line)',
                    background: active ? 'var(--surface)' : 'transparent',
                  }}
                >
                  <div className="type-btn-icon" style={{ color: item.color }}>
                    <Icon name={item.icon} size={16} stroke={1.5} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 500 }}>{item.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 1 }}>{item.desc}</div>
                  </div>
                  <Icon name="chevronRight" size={14} stroke={1.6} style={{ color: 'var(--text-faint)' }} />
                </button>
              );
            })}
            <div
              className="type-btn"
              style={{ justifyContent: 'space-between', cursor: 'default' }}
            >
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>Currency</div>
                <div style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 1 }}>Display symbol &amp; formatting</div>
              </div>
              <select
                aria-label="Display currency"
                value={currencyCode}
                onChange={(e) => setCurrency(e.target.value)}
                style={{
                  padding: '6px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--line)',
                  background: 'var(--surface-2)',
                  color: 'var(--text)',
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.symbol.trim()} {c.code} — {c.label}
                  </option>
                ))}
              </select>
            </div>
            {onReportError && (
              <button
                onClick={() => { setMoreOpen(false); onReportError(); }}
                className="type-btn"
              >
                <div className="type-btn-icon" style={{ color: 'var(--negative)' }}>
                  <Icon name="alert" size={16} stroke={1.5} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 500 }}>Report an error</div>
                  <div style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 1 }}>Email sahilpaudel@gmail.com</div>
                </div>
                <Icon name="chevronRight" size={14} stroke={1.6} style={{ color: 'var(--text-faint)' }} />
              </button>
            )}
          </div>
        </ModalShell>
      )}
    </>
  );
}
