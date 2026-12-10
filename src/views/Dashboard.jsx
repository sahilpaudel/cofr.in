import React, { useMemo, useRef, useState } from 'react';
import { ACCOUNT_TYPES } from '../lib/accountTypes.js';
import { fmtINR, fmtDate } from '../lib/format.js';
import { loadStatements } from '../lib/statementStore.js';
import { loadSubscriptions } from '../lib/subscriptionStore.js';
import { loadPolicies } from '../lib/insuranceStore.js';
import { importDump, isForeignBackup } from '../lib/storage.js';
import { usePrivacy } from '../lib/privacy.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ForeignBackupDialog from '../components/ForeignBackupDialog.jsx';
import StatCard from '../components/StatCard.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import Composition from '../components/Composition.jsx';
import AccountRow from '../components/AccountRow.jsx';
import FamilyBar from '../components/FamilyBar.jsx';
import SiteStats from '../components/SiteStats.jsx';
import ExportDialog from '../components/ExportDialog.jsx';
import { Icon } from '../icons/Icon.jsx';

export default function Dashboard({
  totals, accounts, members = [], memberTotals = [],
  onAdd, onEdit, onImport, onManageFamily, onTour, onNavigate, onOpenStatement,
}) {
  const { mask } = usePrivacy();
  const importRef = useRef();
  const [importing, setImporting] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [foreignBackup, setForeignBackup] = useState(null);

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importRef.current.value = '';

    let dump;
    try {
      const text = await file.text();
      dump = JSON.parse(text);
      if (typeof dump !== 'object' || Array.isArray(dump)) throw new Error();
    } catch {
      alert('Invalid backup file.');
      return;
    }

    if (isForeignBackup(dump)) {
      setForeignBackup(dump);
      return;
    }

    if (!window.confirm('This will overwrite all current data. Continue?')) return;
    setImporting(true);
    try { importDump(dump); } catch { setImporting(false); }
  };

  const stmtByAccount = useMemo(() => {
    const map = {};
    for (const s of loadStatements()) {
      if (s.accountId && !map[s.accountId]) map[s.accountId] = s;
    }
    return map;
  }, []);

  const byType = useMemo(() => {
    const m = {};
    accounts.forEach((a) => {
      const bal = a.type === 'creditCard'
        ? (a.balance != null && a.balance !== '' ? Number(a.balance) : (stmtByAccount[a.id]?.summary?.totalDue ?? 0))
        : (Number(a.balance) || 0);
      m[a.type] = (m[a.type] || 0) + bal;
    });
    return m;
  }, [accounts, stmtByAccount]);

  const recent = useMemo(
    () =>
      [...accounts]
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
        .slice(0, 6),
    [accounts]
  );

  const casGroups = useMemo(() => {
    const mf = accounts
      .filter((a) => a.aggregateKind === 'mutualFund' || a.importKey === 'aggregate:mutualFund')
      .map((account) => ({ account, kind: 'mf' }));
    const demat = accounts
      .filter((a) => a.type === 'stock' && String(a.importKey || '').startsWith('stock:broker:'))
      .sort((a, b) => (Number(b.balance) || 0) - (Number(a.balance) || 0))
      .map((account) => ({ account, kind: 'demat' }));

    const all = [...mf, ...demat];
    if (all.length === 0) return [];

    if (members.length < 2) {
      return [{ key: 'solo', member: null, items: all, total: all.reduce((s, x) => s + (Number(x.account.balance) || 0), 0) }];
    }

    const byMember = new Map();
    members.forEach((m, i) => byMember.set(m.id, { key: m.id, member: m, isYou: i === 0, items: [], total: 0 }));
    const unlinked = { key: 'other', member: null, isYou: false, items: [], total: 0 };

    for (const item of all) {
      const a = item.account;
      const target = a.ownerId
        ? (byMember.get(a.ownerId) || unlinked)
        : byMember.get(members[0].id);
      target.items.push(item);
      target.total += Number(a.balance) || 0;
    }

    return [...byMember.values(), unlinked].filter((g) => g.items.length > 0);
  }, [accounts, members]);

  const assetCount = accounts.filter((a) => ACCOUNT_TYPES[a.type]?.kind === 'asset').length;
  const liabCount = accounts.filter((a) => ACCOUNT_TYPES[a.type]?.kind === 'liability').length;

  const upcomingItems = useMemo(() => {
    const items = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Unpaid credit card bills (from account balance or latest statement)
    for (const a of accounts) {
      if (a.type !== 'creditCard') continue;
      const stmt = stmtByAccount[a.id];
      const bal = a.balance != null && a.balance !== ''
        ? Number(a.balance)
        : (stmt?.summary?.totalDue ?? 0);
      if (!(bal > 0)) continue;

      let days = null;
      let dueLabel = stmt?.summary?.dueDate || '';
      if (a.dueDate) {
        const d = new Date(a.dueDate + 'T00:00:00');
        if (!isNaN(d)) {
          days = Math.round((d - today) / 86400000);
          if (!dueLabel) dueLabel = fmtDate(a.dueDate);
        }
      }

      const urgent = days != null && days <= 5;
      const tag = days == null
        ? (dueLabel ? `Due ${dueLabel}` : 'Bill due')
        : days < 0 ? 'Overdue'
        : days === 0 ? 'Due today'
        : days === 1 ? 'Due tomorrow'
        : `Due in ${days}d`;

      items.push({
        id: `cc-${a.id}`,
        title: a.nickname || a.issuer || 'Credit card',
        sub: tag,
        amount: bal,
        urgent,
        overdue: days != null && days < 0,
        onClick: () => (stmt?.id && onOpenStatement ? onOpenStatement(stmt.id) : onEdit(a)),
      });
    }

    // 2. Active subscriptions due within 7 days (or overdue)
    for (const sub of loadSubscriptions()) {
      if (sub.status !== 'active' || !sub.nextDue) continue;
      const d = new Date(sub.nextDue + 'T00:00:00');
      if (isNaN(d)) continue;
      const days = Math.round((d - today) / 86400000);
      if (days > 7) continue;

      const tag = days < 0 ? 'Overdue'
        : days === 0 ? 'Renews today'
        : days === 1 ? 'Renews tomorrow'
        : `Renews in ${days}d`;

      items.push({
        id: `sub-${sub.id}`,
        title: sub.name,
        sub: tag,
        amount: Number(sub.amount) || 0,
        urgent: days <= 2,
        overdue: days < 0,
        onClick: () => onNavigate?.('subscriptions'),
      });
    }

    // 3. Active insurance policies renewing within 30 days (or overdue)
    for (const pol of loadPolicies()) {
      if (pol.status === 'lapsed' || !pol.nextRenewal) continue;
      const d = new Date(pol.nextRenewal + 'T00:00:00');
      if (isNaN(d)) continue;
      const days = Math.round((d - today) / 86400000);
      if (days > 30) continue;

      const tag = days < 0 ? 'Renewal overdue'
        : days === 0 ? 'Policy renews today'
        : days === 1 ? 'Policy renews tomorrow'
        : `Policy renews in ${days}d`;

      items.push({
        id: `ins-${pol.id}`,
        title: pol.name,
        sub: tag,
        amount: Number(pol.premium) || 0,
        urgent: days <= 7,
        overdue: days < 0,
        onClick: () => onNavigate?.('insurance'),
      });
    }

    return items;
  }, [accounts, stmtByAccount, onEdit, onNavigate, onOpenStatement]);

  if (accounts.length === 0) return (
    <>
      <EmptyState
        onAdd={onAdd}
        onImport={() => importRef.current?.click()}
        onManageFamily={onManageFamily}
        onTour={onTour}
      />
      <input ref={importRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={handleImport} />
      {foreignBackup && (
        <ForeignBackupDialog
          dump={foreignBackup}
          onCancel={() => setForeignBackup(null)}
        />
      )}
    </>
  );

  return (
    <div className="pt-14 fade">
      {/* Top action bar */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 24 }}>
        {onManageFamily && (
          <button
            onClick={onManageFamily}
            className="btn-ghost"
            style={{ fontSize: 11, padding: '5px 12px', borderRadius: 6 }}
          >
            <Icon name="users" size={14} stroke={1.5} style={{ color: 'var(--text-dim)' }} />
            <span className="btn-icon-label">{members.length > 0 ? 'Manage family' : 'Add family'}</span>
          </button>
        )}
        <button
          onClick={() => setShowExport(true)}
          className="btn-ghost"
          style={{ fontSize: 11, padding: '5px 12px', borderRadius: 6 }}
        >
          <Icon name="upload" size={14} stroke={1.5} style={{ color: 'var(--positive)' }} />
          <span className="btn-icon-label">Export</span>
        </button>
        <button
          onClick={() => importRef.current?.click()}
          disabled={importing}
          className="btn-ghost"
          style={{ fontSize: 11, padding: '5px 12px', borderRadius: 6 }}
        >
          <Icon name="download" size={14} stroke={1.5} style={{ color: '#60a5fa' }} />
          <span className="btn-icon-label">{importing ? 'Importing…' : 'Import'}</span>
        </button>
        <input ref={importRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={handleImport} />
      </div>

      {/* Hero */}
      <div className="grid-12 items-end pb-14" style={{ borderBottom: '1px solid var(--line)' }}>
        <div className="col-8">
          <div className="eyebrow mb-5 flex items-center gap-3">
            <span>Net worth</span>
            <span className="dot" />
            <span>{fmtDate(new Date().toISOString())}</span>
          </div>
          <div
            className="rise font-display tabular"
            style={{
              fontSize: 'clamp(40px, 9vw, 116px)',
              fontWeight: 400,
              letterSpacing: '-0.04em',
              lineHeight: 1,
              wordBreak: 'break-word',
            }}
          >
            {mask(fmtINR(totals.net))}
          </div>
          <div className="mt-6 flex items-center" style={{ gap: 24, fontSize: 13, color: 'var(--text-dim)' }}>
            <span className="flex items-center gap-2">
              <span style={{
                width: 6, height: 6, borderRadius: '50%',
                background: 'var(--positive)', display: 'inline-block',
              }} />
              {assetCount} {assetCount === 1 ? 'asset' : 'assets'}
            </span>
            <span className="flex items-center gap-2">
              <span style={{
                width: 6, height: 6, borderRadius: '50%',
                background: 'var(--negative)', display: 'inline-block',
              }} />
              {liabCount} {liabCount === 1 ? 'liability' : 'liabilities'}
            </span>
          </div>
        </div>

        <div className="col-4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <StatCard label="Assets"      value={totals.assets} accent="var(--positive)" />
          <StatCard label="Liabilities" value={totals.liabs}  accent="var(--negative)" sign="−" />
        </div>
      </div>

      {/* Upcoming dues & renewals — only when items exist */}
      {upcomingItems.length > 0 && (
        <div className="mt-8" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 2 }}>
            Needs attention
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 10 }}>
            {upcomingItems.map((item) => {
              const dotColor = item.overdue ? 'var(--negative)' : item.urgent ? 'var(--amber)' : 'var(--text-faint)';
              return (
                <button
                  key={item.id}
                  onClick={item.onClick}
                  className="card-hover"
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                    padding: '12px 16px', borderRadius: 12,
                    border: `1px solid ${item.overdue ? 'rgba(255,107,107,0.35)' : item.urgent ? 'rgba(245,158,11,0.3)' : 'var(--line)'}`,
                    background: 'var(--surface)', textAlign: 'left', cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: dotColor, flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: 11, color: dotColor, marginTop: 1 }}>{item.sub}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 500, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                    {mask(fmtINR(item.amount, { compact: true }))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Family breakdown — only when members are configured */}
      {memberTotals.length > 0 && (
        <FamilyBar memberTotals={memberTotals} onManage={onManageFamily} />
      )}

      <SiteStats style={{ marginTop: 20 }} />

      {/* Composition + recent */}
      <div className="grid-12 mt-12">
        <section className="col-7">
          <SectionHeader title="Composition" caption="Where your wealth lives" />
          <Composition byType={byType} total={totals.assets} />
        </section>

        <section className="col-5">
          <SectionHeader title="Recent activity" caption="Last touched" />
          <div className="list">
            {recent.map((a) => {
              const owner = members.length > 1
                ? (members.find(m => m.id === a.ownerId) || (a.ownerId ? null : members[0]))
                : null;
              return (
                <AccountRow key={a.id} account={a} onClick={() => onEdit(a)} compact statement={stmtByAccount[a.id]} member={owner} />
              );
            })}
          </div>
        </section>
      </div>

      {/* CAS Holdings */}
      {casGroups.length > 0 && (
        <div className="mt-12" style={{ borderTop: '1px solid var(--line)', paddingTop: 32 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
            <div>
              <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 22, letterSpacing: '-0.02em', margin: 0 }}>
                CAS Holdings
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 2 }}>
                Imported from your consolidated account statement
              </div>
            </div>
            {onImport && (
              <button className="btn-ghost" onClick={onImport} style={{ fontSize: 12 }}>
                Update from CAS
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {casGroups.map((group) => (
              <div key={group.key}>
                {group.member && (
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    marginBottom: 8, padding: '0 4px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: group.member.color, flexShrink: 0 }} />
                      <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-dim)' }}>
                        {group.member.name}{group.isYou ? ' (you)' : ''}
                      </span>
                    </div>
                    <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums', color: 'var(--text-dim)' }}>
                      {mask(fmtINR(group.total, { compact: true }))}
                    </span>
                  </div>
                )}

                <div className="list">
                  {group.items.map(({ account: a, kind }) => {
                    const isMf = kind === 'mf';
                    const title = isMf ? 'Mutual Fund Folios' : (a.nickname || a.broker || 'Demat');
                    const accent = isMf ? 'var(--accent-text)' : '#fbbf24';
                    return (
                      <button key={a.id} className="row" onClick={() => onEdit(a)}>
                        <div className="row-icon" style={{ color: accent }}>
                          <Icon name={isMf ? 'mf' : 'stock'} size={16} stroke={1.5} />
                        </div>
                        <div className="row-main">
                          <div className="row-title" style={{ fontWeight: 500 }}>{title}</div>
                          <div className="row-sub">
                            {isMf ? 'Mutual funds · CAS' : 'Demat · CAS'}
                            {a.updatedAt ? ` · ${fmtDate(new Date(a.updatedAt).toISOString())}` : ''}
                          </div>
                        </div>
                        <div className="row-value">
                          <div className="row-amount tabular" style={{ fontWeight: 500 }}>
                            {mask(fmtINR(a.balance))}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showExport && (
        <ExportDialog
          accounts={accounts}
          members={members}
          onClose={() => setShowExport(false)}
        />
      )}

      {foreignBackup && (
        <ForeignBackupDialog
          dump={foreignBackup}
          onCancel={() => setForeignBackup(null)}
        />
      )}
    </div>
  );
}
