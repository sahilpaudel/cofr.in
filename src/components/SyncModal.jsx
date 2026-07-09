import React, { useRef, useState } from 'react';
import ModalShell from './ModalShell.jsx';
import { Icon } from '../icons/Icon.jsx';
import { sendVault, receiveVault } from '../lib/webrtcSync.js';
import { loadAccounts, saveAccounts } from '../lib/storage.js';
import { loadMembers, saveMembers } from '../lib/membersStore.js';
import { loadGoals } from '../lib/goalsStore.js';
import { loadStatements } from '../lib/statementStore.js';
import { loadSubscriptions, saveSubscriptions } from '../lib/subscriptionStore.js';
import { vaultSetRaw } from '../lib/vault.js';

const SIGNAL_URL = import.meta.env.VITE_SIGNAL_URL || '';

function collectBundle() {
  return {
    v: 1,
    accounts: loadAccounts(),
    members: loadMembers(),
    goals: loadGoals(),
    statements: loadStatements(),
    subscriptions: loadSubscriptions(),
  };
}

function applyBundle(bundle) {
  saveAccounts(bundle.accounts || []);
  saveMembers(bundle.members || []);
  saveSubscriptions(bundle.subscriptions || []);
  vaultSetRaw('coffer.v1.goals', JSON.stringify(bundle.goals || []));
  vaultSetRaw('coffer.v2.statements', JSON.stringify(bundle.statements || []));
  window.location.reload();
}

// ── shared UI ─────────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <div style={{
      width: 22, height: 22, borderRadius: '50%',
      border: '2px solid var(--line)',
      borderTopColor: 'var(--accent)',
      animation: 'spin 0.7s linear infinite',
      flexShrink: 0,
    }} />
  );
}

function CodeDisplay({ code }) {
  return (
    <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
      {(code || '      ').split('').map((d, i) => (
        <div key={i} style={{
          width: 44, height: 52, borderRadius: 8,
          border: '1px solid var(--line)',
          background: 'var(--surface)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 26, fontWeight: 700, color: 'var(--text)',
          fontVariantNumeric: 'tabular-nums',
        }}>{d}</div>
      ))}
    </div>
  );
}

// ── Send tab ──────────────────────────────────────────────────────────────────

function SendTab({ onClose }) {
  const [phase, setPhase] = useState('idle'); // idle | uploading | ready | error
  const [code, setCode] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const reset = () => { setPhase('idle'); setCode(''); setErrMsg(''); };

  const handleStart = async () => {
    setPhase('uploading');
    setErrMsg('');
    try {
      const payload = JSON.stringify(collectBundle());
      const c = await sendVault(payload);
      setCode(c);
      setPhase('ready');
    } catch (e) {
      setErrMsg(e.message);
      setPhase('error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {phase === 'idle' && (
        <>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.6 }}>
            Generate a 6-digit code and enter it on your other device to transfer your vault.
            The code expires in 5 minutes.
          </p>
          <button className="btn-primary" onClick={handleStart} style={{ justifyContent: 'center' }}>
            <Icon name="repeat" size={14} stroke={1.8} /> Generate code
          </button>
        </>
      )}

      {phase === 'uploading' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '16px 0' }}>
          <Spinner />
          <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>Uploading vault...</span>
        </div>
      )}

      {phase === 'ready' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <div style={{ fontSize: 13, color: 'var(--text-dim)', textAlign: 'center' }}>
            Enter this code on your other device
          </div>
          <CodeDisplay code={code} />
          <div style={{ fontSize: 12, color: 'var(--text-faint)', textAlign: 'center' }}>
            Expires in 5 minutes
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <button
              onClick={reset}
              style={{
                fontSize: 12, padding: '6px 14px', borderRadius: 6,
                border: '1px solid var(--line)', background: 'transparent',
                color: 'var(--text-dim)', cursor: 'pointer',
              }}
            >
              New code
            </button>
            <button
              onClick={onClose}
              style={{
                fontSize: 12, padding: '6px 14px', borderRadius: 6,
                border: '1px solid var(--line)', background: 'var(--accent)',
                color: '#0a0a0a', fontWeight: 600, cursor: 'pointer',
              }}
            >
              Done
            </button>
          </div>
        </div>
      )}

      {phase === 'error' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{
            padding: '12px 14px', borderRadius: 8,
            background: 'rgba(255,107,107,0.08)',
            border: '1px solid rgba(255,107,107,0.2)',
            fontSize: 13, color: 'var(--negative)', lineHeight: 1.5,
          }}>
            {errMsg || 'An error occurred.'}
          </div>
          <button className="btn-primary" onClick={reset} style={{ justifyContent: 'center' }}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

// ── Receive tab ───────────────────────────────────────────────────────────────

function ReceiveTab() {
  const [phase, setPhase] = useState('idle'); // idle | fetching | confirm | done | error
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [errMsg, setErrMsg] = useState('');
  const [bundle, setBundle] = useState(null);
  const inputRefs = useRef([]);

  const reset = () => { setPhase('idle'); setDigits(['', '', '', '', '', '']); setErrMsg(''); setBundle(null); };

  const handleDigitChange = (idx, val) => {
    const ch = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = ch;
    setDigits(next);
    if (ch && idx < 5) inputRefs.current[idx + 1]?.focus();
  };

  const handleDigitKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) inputRefs.current[idx - 1]?.focus();
    if (e.key === 'ArrowLeft'  && idx > 0) inputRefs.current[idx - 1]?.focus();
    if (e.key === 'ArrowRight' && idx < 5) inputRefs.current[idx + 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = [...digits];
    pasted.split('').forEach((ch, i) => { next[i] = ch; });
    setDigits(next);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const isComplete = digits.every(d => d !== '');

  const handleConnect = async () => {
    if (!isComplete) return;
    setPhase('fetching');
    setErrMsg('');
    try {
      const b = await receiveVault(digits.join(''));
      setBundle(b);
      setPhase('confirm');
    } catch (e) {
      setErrMsg(e.message);
      setPhase('error');
    }
  };

  const handleImport = () => {
    setPhase('done');
    setTimeout(() => applyBundle(bundle), 600);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {phase === 'idle' && (
        <>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.6 }}>
            Enter the 6-digit code from your other device to import its vault.
          </p>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-faint)', marginBottom: 10 }}>Sync code</div>
            <div style={{ display: 'flex', gap: 6 }}>
              {digits.map((d, idx) => (
                <input
                  key={idx}
                  ref={el => { inputRefs.current[idx] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={d}
                  onChange={e => handleDigitChange(idx, e.target.value)}
                  onKeyDown={e => handleDigitKeyDown(idx, e)}
                  onPaste={handlePaste}
                  style={{
                    width: 44, height: 52, borderRadius: 8,
                    border: '1px solid var(--line)',
                    background: 'var(--surface)', color: 'var(--text)',
                    fontSize: 26, fontWeight: 700, textAlign: 'center',
                    outline: 'none', fontVariantNumeric: 'tabular-nums',
                    caretColor: 'var(--accent)', transition: 'border-color 0.15s',
                  }}
                  onFocus={e => { e.target.style.borderColor = 'var(--accent)'; }}
                  onBlur={e => { e.target.style.borderColor = 'var(--line)'; }}
                />
              ))}
            </div>
          </div>
          <button
            className="btn-primary"
            disabled={!isComplete}
            onClick={handleConnect}
            style={{ justifyContent: 'center', opacity: isComplete ? 1 : 0.45 }}
          >
            <Icon name="repeat" size={14} stroke={1.8} /> Import vault
          </button>
        </>
      )}

      {phase === 'fetching' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '16px 0' }}>
          <Spinner />
          <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>Fetching vault...</span>
        </div>
      )}

      {phase === 'confirm' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{
            padding: '14px 16px', borderRadius: 10,
            background: 'var(--surface)', border: '1px solid var(--line)',
            fontSize: 13, color: 'var(--text)', lineHeight: 1.6,
          }}>
            Vault received. This will replace your current data and reload the page.
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={reset}
              style={{
                flex: 1, fontSize: 13, padding: '9px 0', borderRadius: 8,
                border: '1px solid var(--line)', background: 'transparent',
                color: 'var(--text-dim)', cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              className="btn-primary"
              onClick={handleImport}
              style={{ flex: 2, justifyContent: 'center', fontSize: 13, padding: '9px 0', borderRadius: 8 }}
            >
              <Icon name="download" size={14} stroke={1.8} /> Import now
            </button>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '16px 0' }}>
          <div style={{
            width: 44, height: 44, borderRadius: '50%',
            background: 'rgba(110,231,160,0.12)', border: '1px solid rgba(110,231,160,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--positive)',
          }}>
            <Icon name="check" size={20} stroke={2} />
          </div>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--positive)' }}>Imported. Reloading...</span>
        </div>
      )}

      {phase === 'error' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{
            padding: '12px 14px', borderRadius: 8,
            background: 'rgba(255,107,107,0.08)', border: '1px solid rgba(255,107,107,0.2)',
            fontSize: 13, color: 'var(--negative)', lineHeight: 1.5,
          }}>
            {errMsg || 'An error occurred.'}
          </div>
          <button className="btn-primary" onClick={reset} style={{ justifyContent: 'center' }}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

// ── Setup notice ──────────────────────────────────────────────────────────────

function SetupNotice() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.7 }}>
        Device sync requires a free Cloudflare Worker. Follow the steps in{' '}
        <code style={{ fontFamily: 'ui-monospace, monospace', fontSize: 11 }}>cloudflare-worker/README.md</code>,
        then set <code style={{ fontFamily: 'ui-monospace, monospace', fontSize: 11 }}>VITE_SIGNAL_URL</code> and rebuild.
      </div>
      <div style={{
        padding: '14px 16px', borderRadius: 10,
        background: 'var(--surface)', border: '1px solid var(--line)',
        fontFamily: 'ui-monospace, monospace', fontSize: 11,
        color: 'var(--text-dim)', lineHeight: 2,
      }}>
        <div>cd cloudflare-worker</div>
        <div>npx wrangler kv namespace create SIGNALS</div>
        <div>npx wrangler deploy</div>
        <div style={{ marginTop: 8, color: 'var(--text-faint)' }}># then in .env.production:</div>
        <div>VITE_SIGNAL_URL=https://coffer-sync.&lt;you&gt;.workers.dev</div>
      </div>
    </div>
  );
}

// ── Main modal ────────────────────────────────────────────────────────────────

const TABS = [{ k: 'send', label: 'Send' }, { k: 'receive', label: 'Receive' }];

export default function SyncModal({ onClose }) {
  const [activeTab, setActiveTab] = useState('send');

  return (
    <ModalShell onClose={onClose} maxWidth={480}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 24px 16px', borderBottom: '1px solid var(--line)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'var(--surface)', border: '1px solid var(--line)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)',
          }}>
            <Icon name="repeat" size={15} stroke={1.5} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Device sync</div>
            <div style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 1 }}>Transfer vault via 6-digit code</div>
          </div>
        </div>
        <button onClick={onClose} aria-label="Close" style={{ color: 'var(--text-faint)', padding: 4, lineHeight: 0, background: 'none', border: 'none', cursor: 'pointer' }}>
          <Icon name="close" size={18} stroke={1.5} />
        </button>
      </div>

      <div style={{ padding: '20px 24px 24px' }}>
        {!SIGNAL_URL ? <SetupNotice /> : (
          <>
            <div style={{
              display: 'flex', gap: 2, marginBottom: 24,
              background: 'var(--surface)', borderRadius: 8,
              padding: 3, border: '1px solid var(--line)',
            }}>
              {TABS.map(t => (
                <button
                  key={t.k}
                  onClick={() => setActiveTab(t.k)}
                  style={{
                    flex: 1, padding: '7px 0', borderRadius: 6,
                    fontSize: 13, fontWeight: 500, cursor: 'pointer', border: 'none',
                    background: activeTab === t.k ? 'var(--surface-2)' : 'transparent',
                    color: activeTab === t.k ? 'var(--text)' : 'var(--text-dim)',
                    transition: 'all 0.15s',
                    boxShadow: activeTab === t.k ? '0 1px 3px rgba(0,0,0,0.2)' : 'none',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {activeTab === 'send'    && <SendTab onClose={onClose} />}
            {activeTab === 'receive' && <ReceiveTab />}
          </>
        )}
      </div>
    </ModalShell>
  );
}
