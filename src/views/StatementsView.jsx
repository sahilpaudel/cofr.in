import React, { useMemo, useState } from 'react';
import { loadStatements, deleteStatement } from '../lib/statementStore.js';
import { fmtINR, fmtCompactINR } from '../lib/format.js';
import { Icon } from '../icons/Icon.jsx';
import { CATEGORY_COLORS } from '../lib/categorize.js';
import { ACCOUNT_TYPES } from '../lib/accountTypes.js';
import { detectMethod, METHOD_ORDER, METHOD_COLORS } from '../lib/paymentMethod.js';
import { usePrivacy } from '../lib/privacy.jsx';
import StatementAnalysis from '../components/StatementAnalysis.jsx';
import ModalShell from '../components/ModalShell.jsx';

const STATEMENT_TYPES = new Set(['bank', 'creditCard', 'loan', 'nps']);

const MONTH_MAP = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
function toDueDateISO(raw) {
  if (!raw) return '';
  const m1 = raw.match(/(\d{1,2})\s+([A-Za-z]{3,}),?\s+(\d{4})/);
  if (m1) {
    const mo = MONTH_MAP[m1[2].toLowerCase().slice(0, 3)];
    if (mo) return `${m1[3]}-${String(mo).padStart(2, '0')}-${m1[1].padStart(2, '0')}`;
  }
  const m2 = raw.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
  if (m2) {
    const yyyy = m2[3].length === 2 ? '20' + m2[3] : m2[3];
    return `${yyyy}-${m2[2].padStart(2, '0')}-${m2[1].padStart(2, '0')}`;
  }
  return '';
}

export default function StatementsView({ onOpen, accounts = [], onAccountUpdate }) {
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'insights'
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'bank' | 'creditCard' | 'other'
  const [importOpen, setImportOpen] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const eligible = useMemo(
    () => accounts.filter(a => STATEMENT_TYPES.has(a.type)),
    [accounts]
  );
  const selected = eligible.find(a => a.id === selectedId) || null;
  const statements = loadStatements();

  const accountMap = useMemo(() => {
    const m = {};
    for (const a of accounts) m[a.id] = a;
    return m;
  }, [accounts]);

  const bankStatements  = statements.filter(s => s.accountType === 'bank');
  const ccStatements    = statements.filter(s => s.accountType === 'creditCard');
  const otherStatements = statements.filter(s => s.accountType !== 'bank' && s.accountType !== 'creditCard');

  const presentGroups = [
    bankStatements.length > 0 && 'bank',
    ccStatements.length > 0 && 'creditCard',
    otherStatements.length > 0 && 'other',
  ].filter(Boolean);

  const hasInsights = statements.some(s =>
    (s.accountType === 'bank' || s.accountType === 'creditCard') &&
    (s.transactions || []).some(t => t.type === 'debit')
  );

  const handleStatementData = ({ balance, dueDate, contributions }) => {
    if (!selected) return;
    const changes = {};
    if (balance != null) changes.balance = balance;
    if (contributions != null) changes.contributions = contributions;
    if (dueDate) {
      const iso = toDueDateISO(dueDate);
      if (iso) changes.dueDate = iso;
    }
    if (Object.keys(changes).length) onAccountUpdate?.(selected.id, changes);
  };

  const handleViewReport = (id) => {
    setImportOpen(false);
    setRefreshKey(k => k + 1);
    onOpen(id);
  };

  const handleDelete = (id) => {
    deleteStatement(id);
    setRefreshKey(k => k + 1);
  };

  const openImport = () => {
    if (!selectedId && eligible.length === 1) setSelectedId(eligible[0].id);
    setImportOpen(true);
  };

  return (
    <div className="pt-14 pb-24 fade" style={{ maxWidth: 760, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow mb-3">Statements</div>
          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 'clamp(28px, 7vw, 40px)', letterSpacing: '-0.03em', lineHeight: 1, margin: 0 }}>
            {statements.length}
            <span style={{ fontSize: 22, letterSpacing: '-0.01em', color: 'var(--text-dim)', marginLeft: 10 }}>
              {statements.length === 1 ? 'statement' : 'statements'}
            </span>
          </h1>
        </div>

        <button className="btn-primary" onClick={openImport} style={{ alignSelf: 'center' }}>
          <Icon name="plus" size={14} stroke={2} /> Import statement
        </button>
      </div>

      {/* Sub-tabs: Statements | Insights */}
      {(statements.length > 0 || hasInsights) && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          <div className="chips">
            <button
              className={`chip ${activeTab === 'list' ? 'active' : ''}`}
              onClick={() => setActiveTab('list')}
            >
              Saved ({statements.length})
            </button>
            <button
              className={`chip ${activeTab === 'insights' ? 'active' : ''}`}
              onClick={() => setActiveTab('insights')}
            >
              Spending insights
            </button>
          </div>

          {activeTab === 'list' && presentGroups.length > 1 && (
            <div className="chips">
              {[
                ['all', 'All'],
                ...(bankStatements.length ? [['bank', 'Bank']] : []),
                ...(ccStatements.length ? [['creditCard', 'Cards']] : []),
                ...(otherStatements.length ? [['other', 'Other']] : []),
              ].map(([k, label]) => (
                <button
                  key={k}
                  className={`chip ${typeFilter === k ? 'active' : ''}`}
                  onClick={() => setTypeFilter(k)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Import statement modal */}
      {importOpen && (
        <ModalShell onClose={() => setImportOpen(false)} maxWidth={560}>
          <div className="modal-header" style={{ justifyContent: 'space-between' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 4 }}>Local PDF or Gmail</div>
              <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 22, letterSpacing: '-0.02em', margin: 0 }}>
                Import statement
              </h2>
            </div>
            <button
              onClick={() => setImportOpen(false)}
              aria-label="Close"
              style={{ color: 'var(--text-dim)', padding: 4 }}
            >
              <Icon name="close" size={16} stroke={1.6} />
            </button>
          </div>
          <div className="modal-body">
            {eligible.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--text-faint)', padding: '12px 0' }}>
                Add a bank, credit card, loan, or NPS account first so Coffer can match the statement to it.
              </div>
            ) : (
              <>
                <label className="field-label" htmlFor="stmt-account-select">Account</label>
                <select
                  id="stmt-account-select"
                  value={selectedId}
                  onChange={e => setSelectedId(e.target.value)}
                  style={{
                    width: '100%', fontSize: 13, padding: '9px 12px',
                    border: '1px solid var(--line)', borderRadius: 10,
                    background: 'var(--surface)', color: 'var(--text)',
                    outline: 'none', cursor: 'pointer', marginBottom: 14,
                  }}
                >
                  <option value="">Select account…</option>
                  {eligible.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.nickname || ACCOUNT_TYPES[a.type]?.label} · {ACCOUNT_TYPES[a.type]?.label}
                    </option>
                  ))}
                </select>
                {selected && (
                  <StatementAnalysis
                    key={selected.id}
                    account={selected}
                    onViewReport={handleViewReport}
                    onStatementData={handleStatementData}
                  />
                )}
              </>
            )}
          </div>
        </ModalShell>
      )}

      {/* Saved Statements List */}
      {activeTab === 'list' && (
        <div key={refreshKey}>
          {statements.length === 0 ? (
            <div style={{
              textAlign: 'center', padding: '64px 24px',
              border: '1px dashed var(--line)', borderRadius: 16,
              color: 'var(--text-faint)',
            }}>
              <Icon name="file-text" size={32} stroke={1.3} style={{ opacity: 0.4, marginBottom: 12 }} />
              <div style={{ fontSize: 15, color: 'var(--text-dim)', marginBottom: 6 }}>No statements yet</div>
              <p style={{ fontSize: 12.5, maxWidth: 320, margin: '0 auto 22px', lineHeight: 1.55 }}>
                Parse a bank, credit card, loan, or NPS PDF locally on your device — or sync directly from Gmail.
              </p>
              <button className="btn-primary" onClick={openImport}>
                <Icon name="plus" size={14} stroke={2} /> Import first statement
              </button>
            </div>
          ) : (
            <>
              {(typeFilter === 'all' || typeFilter === 'bank') && (
                <StatementSection
                  label="Bank"
                  list={bankStatements}
                  onOpen={onOpen}
                  accountMap={accountMap}
                  onAccountUpdate={onAccountUpdate}
                  onDelete={handleDelete}
                />
              )}
              {(typeFilter === 'all' || typeFilter === 'creditCard') && (
                <StatementSection
                  label="Credit card"
                  list={ccStatements}
                  onOpen={onOpen}
                  accountMap={accountMap}
                  onAccountUpdate={onAccountUpdate}
                  onDelete={handleDelete}
                />
              )}
              {(typeFilter === 'all' || typeFilter === 'other') && (
                <StatementSection
                  label="Loans & NPS"
                  list={otherStatements}
                  onOpen={onOpen}
                  accountMap={accountMap}
                  onAccountUpdate={onAccountUpdate}
                  onDelete={handleDelete}
                />
              )}
            </>
          )}
        </div>
      )}

      {/* Dedicated Spending Insights View */}
      {activeTab === 'insights' && (
        <SpendingInsights statements={statements} accounts={accounts} />
      )}
    </div>
  );
}

function StatementSection({ label, list, onOpen, accountMap, onAccountUpdate, onDelete }) {
  if (list.length === 0) return null;
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase',
        color: 'var(--text-faint)', marginBottom: 10, padding: '0 2px',
      }}>
        <span>{label}</span>
        <span>{list.length}</span>
      </div>
      <div className="list">
        {list.map(s => (
          <StatementRow
            key={s.id}
            s={s}
            onOpen={onOpen}
            linkedAccount={accountMap[s.accountId]}
            onAccountUpdate={onAccountUpdate}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}

/* ── Simplified Statement Row ───────────────────────────────────── */

function StatementRow({ s, onOpen, linkedAccount, onAccountUpdate, onDelete }) {
  const { mask } = usePrivacy();
  const [locallyPaid, setLocallyPaid] = useState(false);

  const txns = s.transactions || [];
  const summary = s.summary || {};
  const meta = ACCOUNT_TYPES[s.accountType] || {};

  const savedAt = s.savedAt
    ? new Date(s.savedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '';

  const institution = linkedAccount?.institution || linkedAccount?.issuer || linkedAccount?.lender || '';
  const title = institution ? `${institution} · ${s.accountNickname}` : s.accountNickname;

  const isCC = s.accountType === 'creditCard';
  const due = summary.totalDue ?? null;
  const dueDate = summary.dueDate || (linkedAccount?.dueDate
    ? new Date(linkedAccount.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '');
  const accountBalance = linkedAccount?.balance;
  const accountExplicitlyPaid = isCC && accountBalance != null && accountBalance !== '' && Number(accountBalance) === 0;
  const paid = (isCC && due === 0) || locallyPaid || accountExplicitlyPaid;

  const handleMarkPaid = (e) => {
    e.stopPropagation();
    setLocallyPaid(true);
    if (s.accountId) onAccountUpdate?.(s.accountId, { balance: 0 });
  };

  const handleMarkUnpaid = (e) => {
    e.stopPropagation();
    setLocallyPaid(false);
    if (s.accountId && due != null) onAccountUpdate?.(s.accountId, { balance: due });
  };

  // Single primary metric per statement type
  let primaryLabel = null;
  let primaryColor = 'var(--text)';
  let secondaryLabel = null;

  if (isCC && due != null && !paid) {
    primaryLabel = mask(fmtINR(due, { compact: true }));
    primaryColor = 'var(--negative)';
    secondaryLabel = dueDate ? `due ${dueDate}` : 'due';
  } else if (s.accountType === 'bank') {
    const withBal = txns.filter(t => t.balance != null);
    const closing = summary.closingBalance ?? (withBal.length > 0 ? withBal[withBal.length - 1].balance : null);
    if (closing != null) {
      primaryLabel = mask(fmtINR(closing, { compact: true }));
      secondaryLabel = 'closing bal';
    }
  } else if (s.accountType === 'loan' && summary.outstandingPrincipal != null) {
    primaryLabel = mask(fmtINR(summary.outstandingPrincipal, { compact: true }));
    primaryColor = 'var(--negative)';
    secondaryLabel = 'outstanding';
  } else if (s.accountType === 'nps' && summary.currentValuation != null) {
    primaryLabel = mask(fmtINR(summary.currentValuation, { compact: true }));
    primaryColor = 'var(--positive)';
    secondaryLabel = 'valuation';
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(s.id)}
      onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onOpen(s.id)}
      className="row"
      style={{ justifyContent: 'space-between' }}
    >
      <div className="row-icon" style={{ color: meta.accent || 'var(--text-dim)' }}>
        <Icon name={meta.icon || 'file-text'} size={16} stroke={1.5} />
      </div>

      <div className="row-main">
        <div className="row-title" style={{ fontWeight: 500 }}>{title}</div>
        <div className="row-sub">
          {savedAt}
          {txns.length > 0 ? ` · ${txns.length} txns` : ' · Summary only'}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        {isCC && due != null && (
          <PaidToggle
            paid={paid}
            onMarkPaid={handleMarkPaid}
            onMarkUnpaid={handleMarkUnpaid}
            canUnpay={locallyPaid || accountExplicitlyPaid}
          />
        )}

        {primaryLabel && (
          <div className="row-value">
            <div className="row-amount tabular" style={{ color: primaryColor, fontWeight: 500 }}>
              {primaryLabel}
            </div>
            {secondaryLabel && <div className="row-date">{secondaryLabel}</div>}
          </div>
        )}

        <button
          onClick={e => { e.stopPropagation(); onDelete?.(s.id); }}
          title="Delete statement"
          aria-label="Delete statement"
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 5, borderRadius: 6, color: 'var(--text-faint)',
            transition: 'color 0.15s ease',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = 'var(--negative)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-faint)'; }}
        >
          <Icon name="trash" size={13} stroke={1.5} />
        </button>

        <Icon name="chevronRight" size={14} stroke={1.6} className="hide-mobile" style={{ color: 'var(--text-faint)' }} />
      </div>
    </div>
  );
}

/* ── Paid toggle ────────────────────────────────────────────────── */

function PaidToggle({ paid, onMarkPaid, onMarkUnpaid, canUnpay }) {
  const [hovered, setHovered] = useState(false);

  if (paid) {
    const showUnpay = canUnpay;
    return (
      <button
        onClick={showUnpay ? onMarkUnpaid : undefined}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          fontSize: 10.5, padding: '3px 9px',
          border: `1px solid ${hovered && showUnpay ? 'var(--negative)' : 'var(--positive)'}`,
          borderRadius: 6, cursor: showUnpay ? 'pointer' : 'default',
          background: 'transparent',
          color: hovered && showUnpay ? 'var(--negative)' : 'var(--positive)',
          transition: 'all 0.15s ease',
        }}
      >
        {hovered && showUnpay ? 'Unpay' : '✓ Paid'}
      </button>
    );
  }

  return (
    <button
      onClick={onMarkPaid}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        fontSize: 10.5, padding: '3px 9px',
        border: `1px solid ${hovered ? 'var(--positive)' : 'var(--line)'}`,
        borderRadius: 6, cursor: 'pointer', background: 'transparent',
        color: hovered ? 'var(--positive)' : 'var(--text-faint)',
        transition: 'all 0.15s ease',
      }}
    >
      Mark paid
    </button>
  );
}

/* ── Dedicated Spending Insights ────────────────────────────────── */

const DAY_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function SpendingInsights({ statements, accounts = [] }) {
  const { mask } = usePrivacy();
  const [scopeId, setScopeId] = useState('all');

  const eligibleAll = statements.filter(
    s => s.accountType === 'bank' || s.accountType === 'creditCard'
  );
  const eligible = scopeId === 'all'
    ? eligibleAll
    : eligibleAll.filter(s => s.id === scopeId);

  const allTxns = eligible.flatMap(s => s.transactions || []);
  const debits  = allTxns.filter(t => t.type === 'debit');
  const credits = allTxns.filter(t => t.type === 'credit');

  if (debits.length === 0) {
    return (
      <div style={{
        textAlign: 'center', padding: '56px 24px',
        border: '1px dashed var(--line)', borderRadius: 16,
        color: 'var(--text-faint)',
      }}>
        <div style={{ fontSize: 14, color: 'var(--text-dim)', marginBottom: 6 }}>No spending data yet</div>
        <div style={{ fontSize: 12 }}>
          Import a bank or credit card statement with transactions to see spending breakdowns.
        </div>
      </div>
    );
  }

  const totalSpend  = debits.reduce((s, t) => s + t.amount, 0);
  const totalIncome = credits.reduce((s, t) => s + t.amount, 0);
  const netFlow     = totalIncome - totalSpend;
  const avgTx       = totalSpend / debits.length;
  const maxTx       = debits.reduce((m, t) => t.amount > m.amount ? t : m, debits[0]);

  const catMap = {};
  for (const t of debits) catMap[t.category] = (catMap[t.category] || 0) + t.amount;
  const cats = Object.entries(catMap)
    .map(([category, total]) => ({ category, total, pct: (total / totalSpend) * 100 }))
    .sort((a, b) => b.total - a.total);

  const dayMap = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
  let hasDates = false;
  for (const t of debits) {
    if (t.date) {
      const d = new Date(t.date);
      if (!isNaN(d)) { hasDates = true; dayMap[DAY_KEYS[d.getDay()]] += t.amount; }
    }
  }
  const maxDay = Math.max(...Object.values(dayMap));

  const txnAccountId = new Map();
  for (const s of eligible) {
    for (const t of s.transactions || []) txnAccountId.set(t, s.accountId);
  }
  const methodMap = {};
  for (const t of debits) {
    const m = detectMethod(t, accounts, txnAccountId.get(t) || null);
    if (!methodMap[m]) methodMap[m] = { count: 0, total: 0 };
    methodMap[m].count++;
    methodMap[m].total += t.amount;
  }
  const methodRows = METHOD_ORDER
    .filter(m => methodMap[m])
    .map(m => ({ method: m, ...methodMap[m], pct: (methodMap[m].total / totalSpend) * 100 }));

  const busiestDay = DAY_KEYS.reduce((a, b) => dayMap[a] >= dayMap[b] ? a : b);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

      {/* Scope bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 11.5, color: 'var(--text-faint)' }}>
          {debits.length} debit txns across {eligible.length} statement{eligible.length !== 1 ? 's' : ''}
        </span>
        {eligibleAll.length > 1 && (
          <select
            value={scopeId}
            onChange={e => setScopeId(e.target.value)}
            style={{
              fontSize: 12, padding: '6px 10px', borderRadius: 8,
              border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--text)',
              cursor: 'pointer',
            }}
          >
            <option value="all">All statements</option>
            {eligibleAll.map(s => (
              <option key={s.id} value={s.id}>{s.accountNickname}</option>
            ))}
          </select>
        )}
      </div>

      {/* Hero metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
        <InsightHero label="Total outflow" value={mask(fmtINR(totalSpend))} accent="#f59e0b" glow />
        <InsightHero label="Avg transaction" value={mask(fmtCompactINR(avgTx))} accent="var(--text-dim)" />
        {totalIncome > 0
          ? <InsightHero label="Total inflow" value={mask(fmtINR(totalIncome))} accent="var(--positive)" />
          : <InsightHero label="Transactions" value={String(debits.length)} accent="var(--text-dim)" />
        }
        <InsightHero
          label="Top mode"
          value={methodRows[0]?.method || '—'}
          accent={METHOD_COLORS[methodRows[0]?.method] || 'var(--text-dim)'}
        />
      </div>

      {/* Net flow + Largest transaction */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 10 }}>
        {totalIncome > 0 && (
          <div style={{
            padding: '14px 16px', background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12,
            display: 'flex', flexDirection: 'column', gap: 10,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 9.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>
                Net flow
              </span>
              <span style={{
                fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums',
                color: netFlow >= 0 ? 'var(--positive)' : 'var(--negative)',
              }}>
                {mask(`${netFlow >= 0 ? '+' : '−'}${fmtINR(Math.abs(netFlow))}`)}
              </span>
            </div>
            <div style={{ height: 6, borderRadius: 6, background: 'var(--line)', overflow: 'hidden', display: 'flex' }}>
              {(() => {
                const tot = totalIncome + totalSpend;
                return (
                  <>
                    <div style={{ width: `${(totalSpend / tot) * 100}%`, background: '#f59e0b' }} />
                    <div style={{ width: `${(totalIncome / tot) * 100}%`, background: 'var(--positive)' }} />
                  </>
                );
              })()}
            </div>
            <div style={{ display: 'flex', gap: 14, fontSize: 10.5, color: 'var(--text-faint)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 6, height: 6, borderRadius: 2, background: '#f59e0b', display: 'inline-block' }} /> Spend
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 6, height: 6, borderRadius: 2, background: 'var(--positive)', display: 'inline-block' }} /> Inflow
              </span>
            </div>
          </div>
        )}

        <div style={{
          padding: '14px 16px', background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
        }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 9.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 6 }}>
              Largest transaction
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {(maxTx.description || maxTx.narration || '—').slice(0, 40)}
            </div>
          </div>
          <div style={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: 'var(--negative)', flexShrink: 0 }}>
            {mask(fmtINR(maxTx.amount))}
          </div>
        </div>
      </div>

      {/* Categories & Payment modes */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 14 }}>
        <div style={{ padding: '16px 18px', background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12 }}>
          <div style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 14 }}>
            By category
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            {cats.map(cat => {
              const color = CATEGORY_COLORS[cat.category] || CATEGORY_COLORS.Other;
              return (
                <div key={cat.category}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5, fontSize: 12.5 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--text-dim)' }}>
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0 }} />
                      {cat.category}
                    </span>
                    <span style={{ display: 'flex', gap: 8, alignItems: 'baseline', fontVariantNumeric: 'tabular-nums' }}>
                      <span style={{ fontSize: 10.5, color: 'var(--text-faint)' }}>{cat.pct.toFixed(0)}%</span>
                      <span style={{ fontWeight: 500, color: 'var(--text)' }}>{mask(fmtINR(cat.total))}</span>
                    </span>
                  </div>
                  <div style={{ height: 4, borderRadius: 4, background: 'var(--line)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${cat.pct}%`, borderRadius: 4, background: color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ padding: '16px 18px', background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12 }}>
          <div style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 14 }}>
            By payment mode
          </div>
          {methodRows.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--text-faint)' }}>Could not classify transactions</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ height: 6, borderRadius: 6, overflow: 'hidden', display: 'flex', gap: 1 }}>
                {methodRows.map(r => (
                  <div key={r.method} style={{ flex: r.total / totalSpend, background: METHOD_COLORS[r.method] }} />
                ))}
              </div>
              {methodRows.map(r => (
                <div key={r.method}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5, fontSize: 12.5 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--text-dim)' }}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, background: METHOD_COLORS[r.method], flexShrink: 0 }} />
                      {r.method}
                    </span>
                    <span style={{ display: 'flex', gap: 8, alignItems: 'baseline', fontVariantNumeric: 'tabular-nums' }}>
                      <span style={{ fontSize: 10.5, color: 'var(--text-faint)' }}>{r.count} · {r.pct.toFixed(0)}%</span>
                      <span style={{ fontWeight: 500, color: 'var(--text)' }}>{mask(fmtINR(r.total))}</span>
                    </span>
                  </div>
                  <div style={{ height: 4, borderRadius: 4, background: 'var(--line)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${r.pct}%`, borderRadius: 4, background: METHOD_COLORS[r.method] }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Spend by day of week */}
      {hasDates && maxDay > 0 && (
        <div style={{ padding: '16px 18px', background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
            <span style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>
              Spend by day of week
            </span>
            <span style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
              Busiest: <strong>{busiestDay}</strong> ({mask(fmtINR(dayMap[busiestDay], { compact: true }))})
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', height: 76 }}>
            {DAY_KEYS.map(day => {
              const val = dayMap[day];
              const pct = maxDay > 0 ? (val / maxDay) * 100 : 0;
              const isWeekend = day === 'Sun' || day === 'Sat';
              const barColor = isWeekend ? '#fb923c' : 'var(--accent-text)';
              return (
                <div key={day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: '100%', height: 56, display: 'flex', alignItems: 'flex-end' }}>
                    <div style={{
                      width: '100%', height: `${Math.max(pct, 6)}%`,
                      background: `${barColor}22`,
                      borderRadius: '3px 3px 0 0',
                      borderTop: `2px solid ${barColor}`,
                    }} />
                  </div>
                  <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>{day}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function InsightHero({ label, value, accent, glow }) {
  return (
    <div style={{
      padding: '14px 16px', background: 'var(--surface)',
      border: `1px solid ${glow ? accent + '44' : 'var(--line)'}`,
      borderRadius: 12, position: 'relative', overflow: 'hidden',
    }}>
      {glow && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 2,
          background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
        }} />
      )}
      <div style={{ fontSize: 9.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontSize: 16, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: accent, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
        {value}
      </div>
    </div>
  );
}
