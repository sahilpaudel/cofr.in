import React from 'react';
import { useCurrency } from '../lib/currency.jsx';

export default function Field({ field, value, onChange }) {
  const { symbol } = useCurrency();
  const id = `f-${field.k}`;
  const prefix = field.prefix === '₹' ? symbol : field.prefix;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {field.label}
        {field.required && <span className="field-required">*</span>}
      </label>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        {prefix && (
          <span style={{ fontSize: 14, color: 'var(--text-dim)' }}>{prefix}</span>
        )}
        {field.type === 'select' ? (
          <select
            id={id}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className="input-line"
          >
            <option value="" style={{ background: '#161616' }} />
            {field.options.map((o) => (
              <option key={o} value={o} style={{ background: '#161616' }}>
                {o}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={id}
            type={field.type || 'text'}
            step={field.step}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            className="input-line"
          />
        )}
      </div>
      {field.hint && <div className="field-hint">{field.hint}</div>}
    </div>
  );
}
