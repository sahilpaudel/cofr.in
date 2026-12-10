import React from 'react';
import { fmtINR } from '../lib/format.js';
import { usePrivacy } from '../lib/privacy.jsx';

export default function StatCard({ label, value, accent, sign = '' }) {
  const { mask } = usePrivacy();
  return (
    <div className="stat">
      <div className="stat-label">
        <span style={{
          width: 4, height: 4, borderRadius: '50%', background: accent, display: 'inline-block',
        }} />
        {label}
      </div>
      <div className="stat-value">
        {mask(`${Number(value) > 0 ? sign : ''}${fmtINR(value, { compact: true }).replace('−', '')}`)}
      </div>
    </div>
  );
}
