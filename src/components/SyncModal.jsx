import React, { useEffect, useRef, useState } from 'react';
import ModalShell from './ModalShell.jsx';
import { Icon } from '../icons/Icon.jsx';
import { startSend, startReceive } from '../lib/webrtcSync.js';
import { loadAccounts, saveAccounts } from '../lib/storage.js';
import { loadMembers, saveMembers } from '../lib/membersStore.js';
import { loadGoals } from '../lib/goalsStore.js';
import { loadStatements } from '../lib/statementStore.js';
import { loadSubscriptions, saveSubscriptions } from '../lib/subscriptionStore.js';
import { vaultSetRaw } from '../lib/vault.js';

const SIGNAL_URL = import.meta.env.VITE_SIGNAL_URL || '';

// ── data helpers ─────────────────────────────────────────────────────────────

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

// ── small shared UI pieces ────────────────────────────────────────────────────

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

function ProgressBar({ value }) {
  return (
    <div style={{
      height: 4, borderRadius: 2,
      background: 'var(--line)',
      overflow: 'hidden',
      width: '100%',
    }}>
      <div style={{
        height: '100%', borderRadius: 2,
        background: 'var(--accent)',
        width: `${Math.round(value * 100)}%`,
        transition: 'width 0.15s ease',
      }} />
    </div>
  );
}

// A single OTP digit box (display, read-only)
function CodeDigitBox({ digit }) {
  return (
    <div style={{
      width: 44, height: 52, borderRadius: 8,
      border: '1px solid var(--line)',
      background: 'var(--surface)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 26, fontWeight: 700,
      color: 'var(--text)',
      letterSpacing: 0,
      fontVariantNumeric: 'tabular-nums',
    }}>
      {digit}
    </div>
  );
}

// 6 OTP digit boxes showing a code
function CodeDisplay({ code }) {
  const digits = (code || '      ').split('');
  return (
    <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
      {digits.map((d, i) => <CodeDigitBox key={i} digit={d} />)}
    </div>
  );
}

// ── Send Tab ──────────────────────────────────────────────────────────────────

function SendTab() {
  const [phase, setPhase] = useState('idle'); // idle|creating|waiting|connecting|sending|done|error
  const [code, setCode] = useState('');
  const [progress, setProgress] = useState(0);
  const [errMsg, setErrMsg] = useState('');
  const sessionRef = useRef(null);

  useEffect(() => {
    return () => { sessionRef.current?.cancel(); };
  }, []);

  const reset = () => {
    sessionRef.current?.cancel();
    sessionRef.current = null;
    setPhase('idle');
    setCode('');
    setProgress(0);
    setErrMsg('');
  };

  const handleStart = () => {
    setPhase('creating');
    setProgress(0);
    setErrMsg('');

    const payload = JSON.stringify(collectBundle());

    const session = startSend(payload, {
      onPhase: (p, codeArg, msg) => {
        setPhase(p);
        if (codeArg) setCode(String(codeArg));
        if (msg) setErrMsg(msg);
      },
      onProgress: (v) => setProgress(v),
    });

    sessionRef.current = session;
    // If code was generated synchronously in startSend, grab it
    if (session.code) setCode(String(session.code));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {phase === 'idle' && (
        <>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.6 }}>
            This device will generate a 6-digit code. Enter it on your other device to receive your vault data.
            The code expires in 5 minutes.
          </p>
          <button className="btn-primary" onClick={handleStart} style={{ justifyContent: 'center' }}>
            <Icon name="repeat" size={14} stroke={1.8} /> Start sync
          </button>
        </>
      )}

      {phase === 'creating' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '16px 0' }}>
          <Spinner />
          <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>Setting up connection...</span>
        </div>
      )}

      {phase === 'waiting' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <div style={{ fontSize: 13, color: 'var(--text-dim)', textAlign: 'center' }}>
            Enter this code on your other device
          </div>
          <CodeDisplay code={code} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-faint)', fontSize: 12 }}>
            <Spinner />
            Waiting for other device...
          </div>
          <button
            onClick={reset}
            style={{
              fontSize: 12, padding: '6px 14px', borderRadius: 6,
              border: '1px solid var(--line)', background: 'transparent',
              color: 'var(--text-dim)', cursor: 'pointer',
            }}
          >
            Cancel
          </button>
        </div>
      )}

      {phase === 'connecting' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '16px 0' }}>
          <Spinner />
          <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>Connecting...</span>
        </div>
      )}

      {phase === 'sending' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 13, color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Spinner />
            Sending vault data...
          </div>
          <ProgressBar value={progress} />
          <div style={{ fontSize: 12, color: 'var(--text-faint)', textAlign: 'right' }}>
            {Math.round(progress * 100)}%
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '16px 0' }}>
          <div style={{
            width: 44, height: 44, borderRadius: '50%',
            background: 'rgba(110,231,160,0.12)',
            border: '1px solid rgba(110,231,160,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--positive)',
          }}>
            <Icon name="check" size={20} stroke={2} />
          </div>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--positive)' }}>Sync complete</span>
          <button
            onClick={reset}
            style={{
              fontSize: 12, padding: '6px 14px', borderRadius: 6,
              border: '1px solid var(--line)', background: 'transparent',
              color: 'var(--text-dim)', cursor: 'pointer', marginTop: 4,
            }}
          >
            Start another sync
          </button>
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

// ── Receive Tab ───────────────────────────────────────────────────────────────

function ReceiveTab() {
  const [phase, setPhase] = useState('idle'); // idle|fetching|connecting|receiving|confirm|done|error
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [progress, setProgress] = useState(0);
  const [errMsg, setErrMsg] = useState('');
  const [bundle, setBundle] = useState(null);
  const sessionRef = useRef(null);
  const inputRefs = useRef([]);

  useEffect(() => {
    return () => { sessionRef.current?.cancel(); };
  }, []);

  const reset = () => {
    sessionRef.current?.cancel();
    sessionRef.current = null;
    setPhase('idle');
    setDigits(['', '', '', '', '', '']);
    setProgress(0);
    setErrMsg('');
    setBundle(null);
  };

  const handleDigitChange = (idx, val) => {
    // accept only digits
    const ch = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = ch;
    setDigits(next);
    if (ch && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && idx > 0) inputRefs.current[idx - 1]?.focus();
    if (e.key === 'ArrowRight' && idx < 5) inputRefs.current[idx + 1]?.focus();
  };

  const handleDigitPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = [...digits];
    pasted.split('').forEach((ch, i) => { next[i] = ch; });
    setDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    inputRefs.current[focusIdx]?.focus();
  };

  const isComplete = digits.every(d => d !== '');
  const codeStr = digits.join('');

  const handleConnect = () => {
    if (!isComplete) return;
    setPhase('fetching');
    setProgress(0);
    setErrMsg('');

    const session = startReceive(codeStr, {
      onPhase: (p, _codeArg, msg) => {
        if (p === 'error') { setErrMsg(msg || 'An error occurred.'); }
        setPhase(p);
      },
      onProgress: (v) => setProgress(v),
      onDone: (b) => {
        setBundle(b);
        setPhase('confirm');
      },
    });
    sessionRef.current = session;
  };

  const handleImport = () => {
    if (bundle) {
      setPhase('done');
      setTimeout(() => applyBundle(bundle), 600);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {phase === 'idle' && (
        <>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.6 }}>
            Enter the 6-digit code shown on your other device to receive its vault data.
          </p>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-faint)', marginBottom: 10 }}>
              Enter sync code
            </div>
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
                  onPaste={handleDigitPaste}
                  style={{
                    width: 44, height: 52, borderRadius: 8,
                    border: `1px solid ${document.activeElement === inputRefs.current[idx] ? 'var(--accent)' : 'var(--line)'}`,
                    background: 'var(--surface)',
                    color: 'var(--text)',
                    fontSize: 26, fontWeight: 700,
                    textAlign: 'center',
                    outline: 'none',
                    fontVariantNumeric: 'tabular-nums',
                    caretColor: 'var(--accent)',
                    transition: 'border-color 0.15s',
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
            <Icon name="repeat" size={14} stroke={1.8} /> Connect
          </button>
        </>
      )}

      {phase === 'fetching' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '16px 0' }}>
          <Spinner />
          <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>Looking up session...</span>
        </div>
      )}

      {phase === 'connecting' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '16px 0' }}>
          <Spinner />
          <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>Connecting...</span>
        </div>
      )}

      {phase === 'receiving' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 13, color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Spinner />
            Receiving vault data...
          </div>
          <ProgressBar value={progress} />
          <div style={{ fontSize: 12, color: 'var(--text-faint)', textAlign: 'right' }}>
            {Math.round(progress * 100)}%
          </div>
        </div>
      )}

      {phase === 'confirm' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{
            padding: '14px 16px', borderRadius: 10,
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            fontSize: 13, color: 'var(--text)', lineHeight: 1.6,
          }}>
            Ready to import data from your other device.
            This will replace your current vault and reload the page.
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
            background: 'rgba(110,231,160,0.12)',
            border: '1px solid rgba(110,231,160,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--positive)',
          }}>
            <Icon name="check" size={20} stroke={2} />
          </div>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--positive)' }}>
            Imported. Reloading...
          </span>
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

// ── Setup notice (no VITE_SIGNAL_URL) ────────────────────────────────────────

function SetupNotice() {
  const steps = [
    'npm i -g wrangler',
    'wrangler login',
    'wrangler kv namespace create SIGNALS  # copy the id into wrangler.toml',
    'wrangler deploy  # copy the worker URL',
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.7 }}>
        P2P sync requires a free Cloudflare Worker for signaling.
        The Worker never sees your vault data — it only exchanges tiny connection tokens.
      </div>
      <div style={{
        padding: '16px 18px', borderRadius: 10,
        background: 'var(--surface)', border: '1px solid var(--line)',
      }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-dim)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Setup steps
        </div>
        <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {steps.map((s, i) => (
            <li key={i} style={{ fontSize: 12, color: 'var(--text-faint)', lineHeight: 1.6 }}>
              <code style={{
                background: 'var(--surface-2)', padding: '2px 6px', borderRadius: 4,
                fontSize: 11, color: 'var(--text-dim)', fontFamily: 'ui-monospace, monospace',
              }}>{s}</code>
            </li>
          ))}
        </ol>
        <div style={{ marginTop: 14, fontSize: 12, color: 'var(--text-faint)', lineHeight: 1.6 }}>
          Then create <code style={{ fontFamily: 'ui-monospace, monospace', fontSize: 11, color: 'var(--text-dim)' }}>.env.local</code> in the app root:<br />
          <code style={{
            background: 'var(--surface-2)', padding: '4px 8px', borderRadius: 4,
            fontSize: 11, color: 'var(--accent-text)', fontFamily: 'ui-monospace, monospace',
            display: 'inline-block', marginTop: 6,
          }}>
            VITE_SIGNAL_URL=https://coffer-sync.YOUR-NAME.workers.dev
          </code>
        </div>
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-faint)', lineHeight: 1.6 }}>
        See <code style={{ fontFamily: 'ui-monospace, monospace', fontSize: 11 }}>cloudflare-worker/README.md</code> in the project for full instructions.
      </div>
    </div>
  );
}

// ── Main Modal ────────────────────────────────────────────────────────────────

const TABS = [
  { k: 'send',    label: 'Send' },
  { k: 'receive', label: 'Receive' },
];

export default function SyncModal({ onClose }) {
  const [activeTab, setActiveTab] = useState('send');
  const configured = !!SIGNAL_URL;

  return (
    <ModalShell onClose={onClose} maxWidth={480}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 24px 16px',
        borderBottom: '1px solid var(--line)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8, flexShrink: 0,
            background: 'var(--surface)', border: '1px solid var(--line)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-dim)',
          }}>
            <Icon name="repeat" size={15} stroke={1.5} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Device sync</div>
            <div style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 1 }}>
              P2P · encrypted · no cloud
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            color: 'var(--text-faint)', padding: 4, lineHeight: 0,
            background: 'none', border: 'none', cursor: 'pointer',
          }}
        >
          <Icon name="close" size={18} stroke={1.5} />
        </button>
      </div>

      {/* Body */}
      <div style={{ padding: '20px 24px 24px' }}>
        {!configured ? (
          <SetupNotice />
        ) : (
          <>
            {/* Tab switcher */}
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
                    fontSize: 13, fontWeight: 500, cursor: 'pointer',
                    border: 'none',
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

            {activeTab === 'send' && <SendTab />}
            {activeTab === 'receive' && <ReceiveTab />}
          </>
        )}
      </div>

      {/* Keyframe for spinner — injected once */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </ModalShell>
  );
}
