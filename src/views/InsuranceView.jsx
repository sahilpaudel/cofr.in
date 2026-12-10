import React, { useMemo, useState } from 'react';
import { Icon } from '../icons/Icon.jsx';
import { fmtINR, fmtDateShort } from '../lib/format.js';
import { usePrivacy } from '../lib/privacy.jsx';
import {
  loadPolicies,
  savePolicies,
  POLICY_TYPES,
  toAnnualPremium,
  advanceRenewalByCycle,
} from '../lib/insuranceStore.js';
import InsuranceModal from '../components/InsuranceModal.jsx';

const CYCLE_SHORT = { yearly: '/yr', quarterly: '/qtr', monthly: '/mo' };

function daysUntil(iso) {
  if (!iso) return null;
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((d - today) / 86400000);
}

function formatRenewal(iso) {
  const diff = daysUntil(iso);
  if (diff == null) return null;
  if (diff < 0) return { label: 'Overdue', color: 'var(--negative)', urgent: true };
  if (diff === 0) return { label: 'Renews today', color: 'var(--negative)', urgent: true };
  if (diff === 1) return { label: 'Renews tomorrow', color: 'var(--amber)', urgent: true };
  if (diff <= 30) return { label: `Due in ${diff}d`, color: 'var(--amber)', urgent: true };
  return { label: fmtDateShort(iso), color: 'var(--text-faint)', urgent: false };
}

export default function InsuranceView({ members = [] }) {
  const { mask } = usePrivacy();
  const [policies, setPolicies] = useState(loadPolicies);
  const [modal, setModal] = useState(null); // null | 'add' | policy object
  const [typeFilter, setTypeFilter] = useState('all');

  const persist = (next) => {
    setPolicies(next);
    savePolicies(next);
  };

  const handleSave = (data) => {
    const now = Date.now();
    if (data.id) {
      persist(policies.map((p) => (p.id === data.id ? { ...data, updatedAt: now } : p)));
    } else {
      persist([...policies, { ...data, id: crypto.randomUUID(), createdAt: now, updatedAt: now }]);
    }
    setModal(null);
  };

  const handleDelete = (id) => {
    persist(policies.filter((p) => p.id !== id));
    setModal(null);
  };

  const handleMarkRenewed = (id) => {
    const now = Date.now();
    persist(
      policies.map((p) =>
        p.id === id
          ? { ...p, nextRenewal: advanceRenewalByCycle(p.nextRenewal, p.cycle), updatedAt: now }
          : p
      )
    );
  };

  const stats = useMemo(() => {
    const active = policies.filter((p) => p.status !== 'lapsed');
    const annualPremium = active.reduce((s, p) => s + toAnnualPremium(p.premium, p.cycle), 0);
    const totalCover = active.reduce((s, p) => s + (Number(p.coverage) || 0), 0);
    const upcoming = active
      .map((p) => ({ p, days: daysUntil(p.nextRenewal) }))
      .filter((x) => x.days != null)
      .sort((a, b) => a.days - b.days);
    const nextDue = upcoming[0] || null;
    const dueSoon = upcoming.filter((x) => x.days <= 30);
    return { activeCount: active.length, annualPremium, totalCover, nextDue, dueSoon };
  }, [policies]);

  const presentTypes = useMemo(
    () => Object.keys(POLICY_TYPES).filter((k) => policies.some((p) => p.type === k)),
    [policies]
  );

  const filtered = useMemo(() => {
    return policies
      .filter((p) => typeFilter === 'all' || p.type === typeFilter)
      .sort((a, b) => {
        const activeDiff = (a.status === 'lapsed' ? 1 : 0) - (b.status === 'lapsed' ? 1 : 0);
        if (activeDiff !== 0) return activeDiff;
        if (!a.nextRenewal) return 1;
        if (!b.nextRenewal) return -1;
        return a.nextRenewal.localeCompare(b.nextRenewal);
      });
  }, [policies, typeFilter]);

  const groupedByMember = useMemo(() => {
    if (members.length < 2) return null;
    const groups = members.map((m, i) => ({
      key: m.id,
      label: i === 0 ? `${m.name} (you)` : m.name,
      color: m.color,
      items: filtered.filter((p) => (i === 0 ? !p.memberId || p.memberId === m.id : p.memberId === m.id)),
    }));
    return groups.filter((g) => g.items.length > 0);
  }, [filtered, members]);

  return (
    <div className="pt-14 pb-24 fade" style={{ maxWidth: 740, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow mb-3">Insurance &amp; Coverage</div>
          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 'clamp(28px, 7vw, 40px)', letterSpacing: '-0.03em', lineHeight: 1, margin: 0 }}>
            {policies.length}
            <span style={{ fontSize: 22, letterSpacing: '-0.01em', color: 'var(--text-dim)', marginLeft: 10 }}>
              {policies.length === 1 ? 'policy' : 'policies'}
            </span>
          </h1>
        </div>
        <button className="btn-primary" onClick={() => setModal('add')} style={{ alignSelf: 'center' }}>
          <Icon name="plus" size={14} stroke={2} /> Add policy
        </button>
      </div>

      {/* Summary strip */}
      {policies.length > 0 && (
        <div style={{
          display: 'flex', flexWrap: 'wrap', marginBottom: 24,
          border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden',
        }}>
          {[
            {
              label: 'Annual premium',
              value: mask(fmtINR(Math.round(stats.annualPremium))),
              note: '/yr',
            },
            {
              label: 'Total cover',
              value: stats.totalCover > 0 ? mask(fmtINR(stats.totalCover, { compact: true })) : '—',
              accent: stats.totalCover > 0 ? 'var(--positive)' : 'var(--text-faint)',
            },
            {
              label: 'Next renewal',
              value: stats.nextDue ? fmtDateShort(stats.nextDue.p.nextRenewal) : '—',
              note: stats.nextDue ? ` · ${mask(fmtINR(stats.nextDue.p.premium, { compact: true }))}` : '',
            },
          ].map((item, i, arr) => (
            <div key={item.label} style={{
              flex: '1 1 130px', padding: '12px 18px',
              borderRight: i < arr.length - 1 ? '1px solid var(--line)' : 'none',
            }}>
              <div style={{ fontSize: 9.5, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 3 }}>
                {item.label}
              </div>
              <div style={{ fontSize: 15, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em', color: item.accent || 'var(--text)' }}>
                {item.value}
                {item.note && <span style={{ fontSize: 11, color: 'var(--text-faint)', marginLeft: 2 }}>{item.note}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Renewal alert banner */}
      {stats.dueSoon.length > 0 && (
        <div style={{
          padding: '12px 16px', borderRadius: 12, marginBottom: 22,
          border: `1px solid ${stats.dueSoon[0].days <= 0 ? 'rgba(255,107,107,0.35)' : 'rgba(245,158,11,0.35)'}`,
          background: stats.dueSoon[0].days <= 0 ? 'rgba(255,107,107,0.06)' : 'rgba(245,158,11,0.06)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              width: 7, height: 7, borderRadius: '50%', flexShrink: 0,
              background: stats.dueSoon[0].days <= 0 ? 'var(--negative)' : 'var(--amber)',
            }} />
            <div style={{ fontSize: 12.5, color: 'var(--text)' }}>
              <strong>{stats.dueSoon[0].p.name}</strong>{' '}
              {stats.dueSoon[0].days < 0 ? 'renewal is overdue'
                : stats.dueSoon[0].days === 0 ? 'renews today'
                : `renews in ${stats.dueSoon[0].days}d`}{' '}
              <span style={{ color: 'var(--text-dim)' }}>
                ({mask(fmtINR(stats.dueSoon[0].p.premium))})
              </span>
              {stats.dueSoon.length > 1 && (
                <span style={{ color: 'var(--text-faint)' }}> · +{stats.dueSoon.length - 1} more due soon</span>
              )}
            </div>
          </div>
          <button
            onClick={() => handleMarkRenewed(stats.dueSoon[0].p.id)}
            style={{
              fontSize: 11.5, padding: '4px 10px', borderRadius: 6,
              border: '1px solid var(--line)', color: 'var(--text-dim)', background: 'var(--surface)',
              cursor: 'pointer',
            }}
          >
            Mark renewed
          </button>
        </div>
      )}

      {/* Type filter */}
      {presentTypes.length > 1 && (
        <div className="chips" style={{ marginBottom: 20 }}>
          <button className={`chip ${typeFilter === 'all' ? 'active' : ''}`} onClick={() => setTypeFilter('all')}>
            All
          </button>
          {presentTypes.map((k) => (
            <button key={k} className={`chip ${typeFilter === k ? 'active' : ''}`} onClick={() => setTypeFilter(k)}>
              {POLICY_TYPES[k].label}
            </button>
          ))}
        </div>
      )}

      {/* Empty state */}
      {policies.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '64px 24px',
          border: '1px dashed var(--line)', borderRadius: 16,
          color: 'var(--text-faint)',
        }}>
          <Icon name="shield" size={32} stroke={1.3} style={{ opacity: 0.4, marginBottom: 12 }} />
          <div style={{ fontSize: 15, color: 'var(--text-dim)', marginBottom: 6 }}>No policies tracked yet</div>
          <p style={{ fontSize: 12.5, maxWidth: 340, margin: '0 auto 22px', lineHeight: 1.55 }}>
            Track term life, health, and vehicle policies — sum insured, annual premiums, and renewal dates in one place.
          </p>
          <button className="btn-primary" onClick={() => setModal('add')}>
            <Icon name="plus" size={14} stroke={2} /> Add first policy
          </button>
        </div>
      ) : groupedByMember ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {groupedByMember.map((group) => (
            <div key={group.key}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase',
                color: 'var(--text-faint)', marginBottom: 10, padding: '0 2px',
              }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: group.color }} />
                <span>{group.label}</span>
                <span style={{ marginLeft: 'auto' }}>{group.items.length}</span>
              </div>
              <div className="list">
                {group.items.map((p) => (
                  <PolicyRow
                    key={p.id}
                    policy={p}
                    onClick={() => setModal(p)}
                    onMarkRenewed={() => handleMarkRenewed(p.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="list">
          {filtered.map((p) => (
            <PolicyRow
              key={p.id}
              policy={p}
              onClick={() => setModal(p)}
              onMarkRenewed={() => handleMarkRenewed(p.id)}
            />
          ))}
        </div>
      )}

      {modal && (
        <InsuranceModal
          policy={modal === 'add' ? null : modal}
          members={members}
          onClose={() => setModal(null)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

function PolicyRow({ policy, onClick, onMarkRenewed }) {
  const { mask } = usePrivacy();
  const meta = POLICY_TYPES[policy.type] || POLICY_TYPES.other;
  const renewal = formatRenewal(policy.nextRenewal);
  const diff = daysUntil(policy.nextRenewal);
  const canRenew = policy.status !== 'lapsed' && diff != null && diff <= 30;
  const isLapsed = policy.status === 'lapsed';

  const subParts = [
    meta.label,
    policy.insurer,
    policy.policyNumber,
    policy.coverage > 0 ? `${mask(fmtINR(policy.coverage, { compact: true }))} cover` : null,
  ].filter(Boolean);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick()}
      className="row"
      style={{ opacity: isLapsed ? 0.55 : 1 }}
    >
      <div className="row-icon" style={{ color: meta.color }}>
        <Icon name="shield" size={16} stroke={1.5} />
      </div>

      <div className="row-main">
        <div className="row-title" style={{ fontWeight: 500, textDecoration: isLapsed ? 'line-through' : 'none' }}>
          {policy.name}
        </div>
        <div className="row-sub">{subParts.join(' · ')}</div>
      </div>

      {canRenew && (
        <button
          onClick={(e) => { e.stopPropagation(); onMarkRenewed(); }}
          title="Advance renewal date by one cycle"
          className="hide-mobile"
          style={{
            fontSize: 10.5, padding: '3px 9px', borderRadius: 6, flexShrink: 0,
            border: '1px solid var(--line)', color: 'var(--text-dim)', background: 'transparent',
            cursor: 'pointer',
          }}
        >
          ✓ Renewed
        </button>
      )}

      <div className="row-value">
        <div className="row-amount tabular" style={{ fontWeight: 500 }}>
          {mask(fmtINR(policy.premium))}
          <span style={{ fontSize: 10.5, color: 'var(--text-faint)', marginLeft: 1 }}>
            {CYCLE_SHORT[policy.cycle] || '/yr'}
          </span>
        </div>
        {renewal && (
          <div className="row-date" style={{ color: renewal.color }}>
            {renewal.label}
          </div>
        )}
      </div>
    </div>
  );
}
