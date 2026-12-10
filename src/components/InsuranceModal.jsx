import React, { useState } from 'react';
import ModalShell from './ModalShell.jsx';
import { Icon } from '../icons/Icon.jsx';
import { POLICY_TYPES } from '../lib/insuranceStore.js';
import { useCurrency } from '../lib/currency.jsx';

const CYCLES = [
  { k: 'yearly',    label: 'Yearly' },
  { k: 'quarterly', label: 'Quarterly' },
  { k: 'monthly',   label: 'Monthly' },
];

const FIELD = { display: 'flex', flexDirection: 'column', gap: 6 };
const LABEL = { fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-faint)', fontWeight: 500 };
const INPUT = {
  padding: '9px 12px', border: '1px solid var(--line)', borderRadius: 8,
  background: 'var(--surface-2)', color: 'var(--text)', fontSize: 14, width: '100%',
};

export default function InsuranceModal({ policy = null, members = [], onClose, onSave, onDelete }) {
  const { symbol } = useCurrency();
  const isEdit = Boolean(policy?.id);

  const [name, setName]                 = useState(policy?.name || '');
  const [insurer, setInsurer]           = useState(policy?.insurer || '');
  const [type, setType]                 = useState(policy?.type || 'health');
  const [coverage, setCoverage]         = useState(policy?.coverage != null && policy?.coverage !== '' ? String(policy.coverage) : '');
  const [premium, setPremium]           = useState(policy?.premium != null && policy?.premium !== '' ? String(policy.premium) : '');
  const [cycle, setCycle]               = useState(policy?.cycle || 'yearly');
  const [nextRenewal, setNextRenewal]   = useState(policy?.nextRenewal || '');
  const [memberId, setMemberId]         = useState(policy?.memberId || '');
  const [policyNumber, setPolicyNumber] = useState(policy?.policyNumber || '');
  const [status, setStatus]             = useState(policy?.status || 'active');

  const canSave = name.trim() && premium !== '' && !isNaN(Number(premium)) && Number(premium) >= 0;

  const handleSave = () => {
    if (!canSave) return;
    onSave({
      ...(policy || {}),
      name: name.trim(),
      insurer: insurer.trim(),
      type,
      coverage: coverage !== '' && !isNaN(Number(coverage)) ? Number(coverage) : null,
      premium: Number(premium),
      cycle,
      nextRenewal,
      memberId: memberId || null,
      policyNumber: policyNumber.trim(),
      status,
    });
  };

  return (
    <ModalShell onClose={onClose} maxWidth={520}>
      <div className="modal-header" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, border: '1px solid var(--line)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: POLICY_TYPES[type]?.color || 'var(--accent-text)',
          }}>
            <Icon name="shield" size={16} stroke={1.5} />
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: 2 }}>Insurance</div>
            <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 20, letterSpacing: '-0.02em', margin: 0 }}>
              {isEdit ? 'Edit policy' : 'Add policy'}
            </h2>
          </div>
        </div>
        <button onClick={onClose} aria-label="Close" style={{ color: 'var(--text-faint)', padding: 4 }}>
          <Icon name="close" size={16} stroke={1.5} />
        </button>
      </div>

      <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Policy type */}
        <div style={FIELD}>
          <label style={LABEL}>Type</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {Object.entries(POLICY_TYPES).map(([k, meta]) => {
              const active = type === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setType(k)}
                  style={{
                    fontSize: 12, padding: '6px 12px', borderRadius: 8, cursor: 'pointer',
                    border: `1px solid ${active ? meta.color : 'var(--line)'}`,
                    background: active ? `${meta.color}1c` : 'transparent',
                    color: active ? meta.color : 'var(--text-dim)',
                    fontWeight: active ? 500 : 400,
                  }}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="form-grid-2">
          <div style={FIELD}>
            <label style={LABEL}>Policy name</label>
            <input
              style={INPUT}
              placeholder="e.g. Optima Secure"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div style={FIELD}>
            <label style={LABEL}>Insurer</label>
            <input
              style={INPUT}
              placeholder="e.g. HDFC Ergo"
              value={insurer}
              onChange={(e) => setInsurer(e.target.value)}
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div style={FIELD}>
            <label style={LABEL}>Sum insured ({symbol.trim()})</label>
            <input
              style={INPUT}
              type="number"
              min="0"
              placeholder="e.g. 10000000"
              value={coverage}
              onChange={(e) => setCoverage(e.target.value)}
            />
          </div>
          <div style={FIELD}>
            <label style={LABEL}>Premium ({symbol.trim()})</label>
            <input
              style={INPUT}
              type="number"
              min="0"
              placeholder="0"
              value={premium}
              onChange={(e) => setPremium(e.target.value)}
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div style={FIELD}>
            <label style={LABEL}>Billing cycle</label>
            <select style={INPUT} value={cycle} onChange={(e) => setCycle(e.target.value)}>
              {CYCLES.map((c) => <option key={c.k} value={c.k}>{c.label}</option>)}
            </select>
          </div>
          <div style={FIELD}>
            <label style={LABEL}>Next renewal</label>
            <input
              style={INPUT}
              type="date"
              value={nextRenewal}
              onChange={(e) => setNextRenewal(e.target.value)}
            />
          </div>
        </div>

        {members.length > 0 && (
          <div style={FIELD}>
            <label style={LABEL}>Insured member</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {members.map((m, i) => {
                const val = i === 0 ? '' : m.id;
                const selected = (memberId || '') === val;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMemberId(val)}
                    style={{
                      fontSize: 12, padding: '5px 11px 5px 8px',
                      borderRadius: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                      border: `1px solid ${selected ? m.color : 'var(--line)'}`,
                      background: selected ? `${m.color}22` : 'transparent',
                      color: selected ? m.color : 'var(--text-dim)',
                      fontWeight: selected ? 600 : 400,
                    }}
                  >
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: m.color, display: 'inline-block' }} />
                    {m.name}{i === 0 ? ' (you)' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="form-grid-2">
          <div style={FIELD}>
            <label style={LABEL}>Policy no. (optional)</label>
            <input
              style={INPUT}
              placeholder="e.g. POL-84920"
              value={policyNumber}
              onChange={(e) => setPolicyNumber(e.target.value)}
            />
          </div>
          {isEdit && (
            <div style={FIELD}>
              <label style={LABEL}>Status</label>
              <select style={INPUT} value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="active">Active</option>
                <option value="lapsed">Inactive / Lapsed</option>
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="modal-footer">
        {isEdit ? (
          <button
            onClick={() => onDelete(policy.id)}
            style={{ fontSize: 12.5, color: 'var(--text-faint)', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Icon name="trash" size={13} stroke={1.5} /> Delete
          </button>
        ) : <div />}
        <div className="flex items-center gap-2">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={!canSave}>
            {isEdit ? 'Save changes' : 'Add policy'}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
