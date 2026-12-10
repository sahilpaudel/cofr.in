import React, { useState } from 'react';
import ModalShell from './ModalShell.jsx';
import { useCurrency } from '../lib/currency.jsx';

const TODAY = new Date().toISOString().slice(0, 10);

const inputStyle = {
  width: '100%', fontSize: 14, padding: '9px 12px',
  border: '1px solid var(--line)', borderRadius: 10,
  background: 'var(--surface-2)', color: 'var(--text)',
  outline: 'none', fontFamily: 'inherit',
};

export default function SplitModal({ split, onSave, onDelete, onClose }) {
  const { symbol } = useCurrency();
  const editing = !!split?.id;
  const [name,      setName]      = useState(split?.name || '');
  const [amount,    setAmount]    = useState(split?.amount ? String(split.amount) : '');
  const [desc,      setDesc]      = useState(split?.description || '');
  const [date,      setDate]      = useState(split?.date || TODAY);
  const [direction, setDirection] = useState(split?.direction || 'lent');
  const [note,      setNote]      = useState(split?.note || '');

  const submit = () => {
    const amt = parseFloat(amount);
    if (!name.trim() || !amt || amt <= 0) return;
    onSave({ ...(split || {}), name: name.trim(), amount: amt, description: desc.trim(), date, direction, note: note.trim() });
  };

  return (
    <ModalShell onClose={onClose} title={editing ? 'Edit IOU' : 'New IOU'}>
      {/* Direction toggle */}
      <div style={{ display: 'flex', background: 'var(--surface-2)', borderRadius: 10, padding: 3, marginBottom: 20 }}>
        {['lent', 'borrowed'].map(d => (
          <button
            key={d}
            type="button"
            onClick={() => setDirection(d)}
            style={{
              flex: 1, padding: '8px', fontSize: 13, fontWeight: 500,
              borderRadius: 8, border: 'none', cursor: 'pointer', transition: 'all 0.15s',
              background: direction === d ? 'var(--surface)' : 'transparent',
              color: direction === d
                ? (d === 'lent' ? 'var(--positive)' : 'var(--negative)')
                : 'var(--text-faint)',
              boxShadow: direction === d ? '0 1px 3px rgba(0,0,0,0.3)' : 'none',
            }}
          >
            {d === 'lent' ? '↑ They owe me' : '↓ I owe them'}
          </button>
        ))}
      </div>

      {/* Amount */}
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <span style={{ fontSize: 22, color: 'var(--text-faint)', fontFamily: 'Fraunces, serif' }}>{symbol.trim()}</span>
          <input
            type="number"
            inputMode="decimal"
            placeholder="0"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()}
            autoFocus
            style={{
              fontSize: 32, fontWeight: 600, fontFamily: 'Fraunces, serif',
              letterSpacing: '-0.02em', textAlign: 'center',
              width: 180, border: 'none', background: 'transparent',
              color: direction === 'lent' ? 'var(--positive)' : 'var(--negative)',
              outline: 'none',
            }}
          />
        </div>
      </div>

      {/* Fields */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Person's name"
          value={name}
          onChange={e => setName(e.target.value)}
          style={inputStyle}
        />
        <input
          type="text"
          placeholder="What for? (e.g. Dinner, Uber)"
          value={desc}
          onChange={e => setDesc(e.target.value)}
          style={inputStyle}
        />
        <input
          type="date"
          value={date}
          max={TODAY}
          onChange={e => setDate(e.target.value)}
          style={{ ...inputStyle, colorScheme: 'dark' }}
        />
        <input
          type="text"
          placeholder="Note (optional)"
          value={note}
          onChange={e => setNote(e.target.value)}
          style={inputStyle}
        />
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 10 }}>
        <button
          type="button"
          onClick={submit}
          disabled={!name.trim() || !amount || parseFloat(amount) <= 0}
          style={{
            flex: 1, padding: '11px', borderRadius: 10, fontWeight: 600, fontSize: 14,
            background: 'var(--accent-bg)', color: 'var(--accent-bg-text)',
            border: 'none', cursor: 'pointer',
            opacity: (!name.trim() || !amount || parseFloat(amount) <= 0) ? 0.4 : 1,
            transition: 'opacity 0.15s',
          }}
        >
          {editing ? 'Save changes' : 'Add IOU'}
        </button>
        {editing && (
          <button
            type="button"
            onClick={() => onDelete(split.id)}
            style={{
              padding: '11px 16px', borderRadius: 10, fontSize: 13,
              border: '1px solid rgba(255,107,107,0.3)', background: 'transparent',
              color: 'var(--negative)', cursor: 'pointer',
            }}
          >
            Delete
          </button>
        )}
      </div>
    </ModalShell>
  );
}
