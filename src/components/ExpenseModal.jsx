import React, { useState } from 'react';
import ModalShell from './ModalShell.jsx';
import { useCurrency } from '../lib/currency.jsx';

export const CATEGORIES = {
  food:          { label: 'Food',          emoji: '🍔', color: '#f97316' },
  transport:     { label: 'Transport',     emoji: '🚗', color: '#06b6d4' },
  shopping:      { label: 'Shopping',      emoji: '🛍️', color: '#a855f7' },
  entertainment: { label: 'Fun',           emoji: '🎬', color: '#ec4899' },
  bills:         { label: 'Bills',         emoji: '💡', color: '#f59e0b' },
  health:        { label: 'Health',        emoji: '💊', color: '#10b981' },
  travel:        { label: 'Travel',        emoji: '✈️', color: '#38bdf8' },
  home:          { label: 'Home',          emoji: '🏠', color: '#84cc16' },
  education:     { label: 'Education',     emoji: '📚', color: '#d9b67c' },
  other:         { label: 'Other',         emoji: '💰', color: '#6b7280' },
};

const TODAY = new Date().toISOString().slice(0, 10);

const inputStyle = {
  width: '100%', fontSize: 14, padding: '9px 12px',
  border: '1px solid var(--line)', borderRadius: 10,
  background: 'var(--surface-2)', color: 'var(--text)',
  outline: 'none', fontFamily: 'inherit',
};

export default function ExpenseModal({ expense, onSave, onDelete, onClose }) {
  const { symbol } = useCurrency();
  const editing = !!expense?.id;
  const [amount, setAmount]       = useState(expense?.amount ? String(expense.amount) : '');
  const [category, setCategory]   = useState(expense?.category || 'food');
  const [desc, setDesc]           = useState(expense?.description || '');
  const [date, setDate]           = useState(expense?.date || TODAY);
  const [note, setNote]           = useState(expense?.note || '');

  const submit = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return;
    onSave({ ...(expense || {}), amount: amt, category, description: desc.trim(), date, note: note.trim() });
  };

  return (
    <ModalShell onClose={onClose} title={editing ? 'Edit Expense' : 'Add Expense'}>
      {/* Amount */}
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 8 }}>
          Amount
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <span style={{ fontSize: 24, color: 'var(--text-faint)', fontFamily: 'Fraunces, serif' }}>{symbol.trim()}</span>
          <input
            type="number"
            inputMode="decimal"
            placeholder="0"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()}
            autoFocus
            style={{
              fontSize: 36, fontWeight: 600, fontFamily: 'Fraunces, serif',
              letterSpacing: '-0.02em', textAlign: 'center',
              width: 200, border: 'none', background: 'transparent',
              color: 'var(--text)', outline: 'none',
            }}
          />
        </div>
      </div>

      {/* Category grid */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 10 }}>
          Category
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
          {Object.entries(CATEGORIES).map(([key, cat]) => {
            const active = category === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                  padding: '8px 4px', borderRadius: 10,
                  border: active ? `1px solid ${cat.color}` : '1px solid var(--line)',
                  background: active ? `${cat.color}18` : 'transparent',
                  cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                <span style={{ fontSize: 18 }}>{cat.emoji}</span>
                <span style={{ fontSize: 9.5, color: active ? cat.color : 'var(--text-faint)', fontWeight: active ? 600 : 400 }}>
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Description + Date */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
        <input
          type="text"
          placeholder="What was it for?"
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
          disabled={!amount || parseFloat(amount) <= 0}
          style={{
            flex: 1, padding: '11px', borderRadius: 10, fontWeight: 600, fontSize: 14,
            background: 'var(--accent-bg)', color: 'var(--accent-bg-text)',
            border: 'none', cursor: 'pointer', opacity: (!amount || parseFloat(amount) <= 0) ? 0.4 : 1,
            transition: 'opacity 0.15s',
          }}
        >
          {editing ? 'Save changes' : 'Add expense'}
        </button>
        {editing && (
          <button
            type="button"
            onClick={() => onDelete(expense.id)}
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
