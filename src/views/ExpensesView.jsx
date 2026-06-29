import React, { useMemo, useState } from 'react';
import { fmtINR } from '../lib/format.js';
import { loadExpenses, upsertExpense, deleteExpense } from '../lib/expenseStore.js';
import { loadSplits, upsertSplit, settleSplit, deleteSplit } from '../lib/splitStore.js';
import ExpenseModal, { CATEGORIES } from '../components/ExpenseModal.jsx';
import SplitModal from '../components/SplitModal.jsx';

// ── helpers ───────────────────────────────────────────────────────────────────

function todayStr() { return new Date().toISOString().slice(0, 10); }

function daysSince(dateStr) {
  return Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000));
}

function formatDay(dateStr) {
  const today = todayStr();
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (dateStr === today) return 'Today';
  if (dateStr === yesterday) return 'Yesterday';
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

function monthLabel(year, month) {
  return new Date(year, month, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

// Compact ₹ for tight spaces: ₹1.2k, ₹12k, ₹1.2L
function fmtK(n) {
  if (!n) return '–';
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)   return `₹${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k`;
  return `₹${Math.round(n)}`;
}

// ── shared sub-components ─────────────────────────────────────────────────────

function Avatar({ name, size = 38 }) {
  const COLORS = ['#6366f1','#8b5cf6','#ec4899','#10b981','#f59e0b','#ef4444','#06b6d4','#84cc16'];
  const bg = COLORS[(name || '?').charCodeAt(0) % COLORS.length];
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: bg, flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.38, fontWeight: 700, color: '#fff',
    }}>
      {(name || '?')[0].toUpperCase()}
    </div>
  );
}

function DaysChip({ days }) {
  const color = days > 60 ? 'var(--negative)' : days > 30 ? '#f97316' : days > 14 ? 'var(--amber)' : 'var(--text-faint)';
  return (
    <span style={{
      fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 20, flexShrink: 0,
      background: days > 14 ? `${color}22` : 'var(--surface)',
      color, border: `1px solid ${color}44`, letterSpacing: '0.02em',
    }}>
      {days}d
    </span>
  );
}

// ── CategoryBar ───────────────────────────────────────────────────────────────

function CategoryBar({ expenses }) {
  const totals = {};
  expenses.forEach(e => { totals[e.category] = (totals[e.category] || 0) + e.amount; });
  const grand = Object.values(totals).reduce((s, v) => s + v, 0);
  if (!grand) return null;
  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', height: 4, borderRadius: 2, overflow: 'hidden', marginBottom: 10 }}>
        {sorted.map(([k, v]) => (
          <div key={k} style={{ flex: v / grand, background: CATEGORIES[k]?.color || '#6b7280', transition: 'flex 0.4s' }} />
        ))}
      </div>
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2, scrollbarWidth: 'none' }}>
        {sorted.map(([k, v]) => {
          const cat = CATEGORIES[k];
          if (!cat) return null;
          return (
            <div key={k} style={{
              display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0,
              padding: '5px 10px', borderRadius: 20,
              background: `${cat.color}18`, border: `1px solid ${cat.color}44`,
            }}>
              <span style={{ fontSize: 12 }}>{cat.emoji}</span>
              <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>{cat.label}</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: cat.color }}>{fmtINR(v)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── InsightsPanel ─────────────────────────────────────────────────────────────

function InsightsPanel({ expenses, year, month }) {
  const [open, setOpen] = useState(false);

  const today     = todayStr();
  const mStart    = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  const daysInMon = new Date(year, month + 1, 0).getDate();
  const mEnd      = `${year}-${String(month + 1).padStart(2, '0')}-${String(daysInMon).padStart(2, '0')}`;
  const lastDay   = today < mEnd ? today : mEnd;
  const daysElapsed = Math.max(1, daysSince(mStart) + 1);

  // --- aggregate ---
  const dayTotals = {};
  const dowTotals = Array(7).fill(0); // Mon=0 … Sun=6
  expenses.forEach(e => {
    dayTotals[e.date] = (dayTotals[e.date] || 0) + e.amount;
    const dow = (new Date(e.date + 'T00:00:00').getDay() + 6) % 7;
    dowTotals[dow] += e.amount;
  });

  const monthTotal  = expenses.reduce((s, e) => s + e.amount, 0);
  const activeDays  = Object.keys(dayTotals).filter(d => d <= today && d >= mStart).length;
  const avgPerDay   = monthTotal / daysElapsed;
  const peakEntry   = Object.entries(dayTotals).sort((a, b) => b[1] - a[1])[0] || null;
  const peakDate    = peakEntry ? new Date(peakEntry[0] + 'T00:00:00') : null;
  const peakLabel   = peakDate ? peakDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '–';

  // --- weekly buckets (calendar weeks within month, Mon-Sun) ---
  const weeks = useMemo(() => {
    const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;
    const buckets = [];
    let day = 1;
    while (day <= daysInMon) {
      const startDay = day;
      const slotOffset = day === 1 ? firstDow : 0;
      const endDay = Math.min(daysInMon, day + (7 - slotOffset) - 1);
      const startStr = `${year}-${String(month+1).padStart(2,'0')}-${String(startDay).padStart(2,'0')}`;
      const endStr   = `${year}-${String(month+1).padStart(2,'0')}-${String(endDay).padStart(2,'0')}`;
      let total = 0;
      for (let d = startDay; d <= endDay; d++) {
        const ds = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
        total += dayTotals[ds] || 0;
      }
      buckets.push({ label: `${startDay}–${endDay}`, total });
      day = endDay + 1;
    }
    return buckets;
  }, [expenses, year, month]);

  const maxWeek = Math.max(...weeks.map(w => w.total), 1);

  // --- calendar cells ---
  const firstDow  = (new Date(year, month, 1).getDay() + 6) % 7;
  const maxDay    = Math.max(...Object.values(dayTotals), 1);
  const cells = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMon }, (_, i) => {
      const d = i + 1;
      const date = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      return { d, date, total: dayTotals[date] || 0 };
    }),
  ];

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          width: '100%', padding: '10px 14px', borderRadius: 12, marginBottom: 14,
          background: 'var(--surface)', border: '1px solid var(--line)',
          cursor: 'pointer', fontSize: 12, color: 'var(--text-dim)',
          transition: 'border-color 0.15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--text-faint)'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--line)'; }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 14 }}>📊</span>
          Monthly Insights
        </span>
        <span style={{ fontSize: 11, color: 'var(--text-faint)', display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ color: 'var(--text-dim)' }}>avg {fmtK(avgPerDay)}/day</span>
          <span>›</span>
        </span>
      </button>
    );
  }

  return (
    <div style={{
      borderRadius: 14, border: '1px solid var(--line)',
      background: 'var(--surface)', marginBottom: 14, overflow: 'hidden',
    }}>
      {/* panel header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px', borderBottom: '1px solid var(--line)',
      }}>
        <span style={{ fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>
          Monthly Insights
        </span>
        <button onClick={() => setOpen(false)} style={{ fontSize: 16, color: 'var(--text-faint)', cursor: 'pointer', lineHeight: 1 }}>
          ✕
        </button>
      </div>

      <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* ─ Key stats ────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {[
            { label: 'Avg / day',    value: fmtK(avgPerDay) },
            { label: 'Active days',  value: `${activeDays} / ${daysElapsed}` },
            { label: peakLabel,      value: peakEntry ? fmtK(peakEntry[1]) : '–', sub: 'peak day' },
          ].map(({ label, value, sub }) => (
            <div key={label} style={{
              padding: '10px 12px', borderRadius: 10,
              background: 'var(--surface-2)', border: '1px solid var(--line)',
            }}>
              <div style={{ fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 5 }}>
                {sub || label}
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
              {sub && <div style={{ fontSize: 10, color: 'var(--text-faint)', marginTop: 2 }}>{label}</div>}
            </div>
          ))}
        </div>

        {/* ─ Weekly bars ──────────────────────────────────────── */}
        <div>
          <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 10 }}>
            Weekly spending
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end', height: 64 }}>
            {weeks.map((wk, i) => {
              const pct = wk.total / maxWeek;
              const barH = Math.max(pct * 52, wk.total > 0 ? 4 : 0);
              const isMax = wk.total === Math.max(...weeks.map(w => w.total)) && wk.total > 0;
              return (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  {wk.total > 0 && (
                    <span style={{ fontSize: 8.5, color: isMax ? 'var(--accent-text)' : 'var(--text-faint)', fontWeight: isMax ? 700 : 400 }}>
                      {fmtK(wk.total)}
                    </span>
                  )}
                  <div style={{
                    width: '100%', height: barH, borderRadius: '4px 4px 0 0',
                    background: isMax
                      ? 'var(--accent)'
                      : wk.total > 0 ? 'var(--text-faint)' : 'var(--line)',
                    transition: 'height 0.3s ease',
                    marginTop: 'auto',
                  }} />
                  <div style={{ fontSize: 8.5, color: 'var(--text-faint)', lineHeight: 1 }}>{wk.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ─ Spending calendar ────────────────────────────────── */}
        <div>
          <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 8 }}>
            Spending calendar
          </div>

          {/* Day-of-week headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, marginBottom: 3 }}>
            {['Mo','Tu','We','Th','Fr','Sa','Su'].map((d, i) => (
              <div key={i} style={{ textAlign: 'center', fontSize: 8.5, color: 'var(--text-faint)' }}>{d}</div>
            ))}
          </div>

          {/* Calendar grid with amounts */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3 }}>
            {cells.map((cell, i) => {
              if (!cell) return <div key={i} />;
              const isToday  = cell.date === today;
              const isFuture = cell.date > today;
              const intensity = cell.total / maxDay;
              const bgAlpha = cell.total > 0 ? 0.06 + intensity * 0.58 : 0;
              const textDark = intensity > 0.45;
              return (
                <div
                  key={i}
                  title={cell.total ? fmtINR(cell.total) : undefined}
                  style={{
                    height: 44, borderRadius: 7, position: 'relative', overflow: 'hidden',
                    background: isFuture
                      ? 'transparent'
                      : cell.total > 0
                        ? `rgba(212,255,58,${bgAlpha})`
                        : 'var(--surface-2)',
                    border: isToday ? '1.5px solid var(--accent)' : '1.5px solid transparent',
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  {/* Day number */}
                  <span style={{
                    position: 'absolute', top: 3, right: 4,
                    fontSize: 7.5, fontWeight: isToday ? 700 : 400,
                    color: isFuture
                      ? 'transparent'
                      : isToday
                        ? (textDark ? '#0a0a0a' : 'var(--accent)')
                        : 'var(--text-faint)',
                  }}>
                    {cell.d}
                  </span>
                  {/* Amount */}
                  {!isFuture && cell.total > 0 && (
                    <span style={{
                      fontSize: 9, fontWeight: 700, lineHeight: 1,
                      color: textDark ? '#0a0a0a' : 'var(--accent-text)',
                      letterSpacing: '-0.02em',
                    }}>
                      {fmtK(cell.total)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ─ Day of week pattern ──────────────────────────────── */}
        <div>
          <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 10 }}>
            By day of week
          </div>
          {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d, i) => {
            const val = dowTotals[i];
            const maxDow = Math.max(...dowTotals, 1);
            const pct = val / maxDow;
            const isTop = val > 0 && val === Math.max(...dowTotals);
            return (
              <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span style={{ width: 26, fontSize: 10, color: 'var(--text-faint)', flexShrink: 0 }}>{d}</span>
                <div style={{ flex: 1, height: 5, borderRadius: 3, background: 'var(--surface-2)' }}>
                  <div style={{
                    width: `${pct * 100}%`, height: '100%', borderRadius: 3,
                    background: isTop ? 'var(--accent)' : 'var(--text-faint)',
                    transition: 'width 0.35s ease',
                  }} />
                </div>
                <span style={{
                  fontSize: 10, width: 40, textAlign: 'right', flexShrink: 0,
                  color: isTop ? 'var(--accent-text)' : 'var(--text-faint)',
                  fontWeight: isTop ? 600 : 400,
                }}>
                  {val ? fmtK(val) : ''}
                </span>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}

// ── main view ─────────────────────────────────────────────────────────────────

export default function ExpensesView() {
  const now = new Date();
  const [expenses,    setExpenses]    = useState(loadExpenses);
  const [splits,      setSplits]      = useState(loadSplits);
  const [curYear,     setCurYear]     = useState(now.getFullYear());
  const [curMonth,    setCurMonth]    = useState(now.getMonth());
  const [openDays,    setOpenDays]    = useState(() => new Set([todayStr()]));
  const [showSettled, setShowSettled] = useState(false);
  const [expModal,    setExpModal]    = useState(null);
  const [splitModal,  setSplitModal]  = useState(null);

  const mKey = `${curYear}-${String(curMonth + 1).padStart(2, '0')}`;

  const monthExpenses = useMemo(
    () => expenses.filter(e => e.date?.startsWith(mKey)),
    [expenses, mKey],
  );

  const monthTotal = useMemo(() => monthExpenses.reduce((s, e) => s + e.amount, 0), [monthExpenses]);

  const dayGroups = useMemo(() => {
    const map = {};
    monthExpenses.forEach(e => {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    });
    return Object.entries(map)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([date, items]) => ({
        date,
        items: items.sort((a, b) => b.createdAt - a.createdAt),
        total: items.reduce((s, e) => s + e.amount, 0),
      }));
  }, [monthExpenses]);

  const activeSplits  = useMemo(() => splits.filter(s => !s.settledAt), [splits]);
  const settledSplits = useMemo(() => splits.filter(s =>  s.settledAt), [splits]);

  const isCurrentMonth = curYear === now.getFullYear() && curMonth === now.getMonth();

  const prevMonth = () => {
    if (curMonth === 0) { setCurYear(y => y - 1); setCurMonth(11); }
    else setCurMonth(m => m - 1);
  };
  const nextMonth = () => {
    const ny = curMonth === 11 ? curYear + 1 : curYear;
    const nm = curMonth === 11 ? 0 : curMonth + 1;
    if (ny > now.getFullYear() || (ny === now.getFullYear() && nm > now.getMonth())) return;
    setCurYear(ny); setCurMonth(nm);
  };

  const toggleDay = (date) => setOpenDays(prev => {
    const next = new Set(prev);
    next.has(date) ? next.delete(date) : next.add(date);
    return next;
  });

  const refresh = () => { setExpenses(loadExpenses()); };
  const refreshSplits = () => { setSplits(loadSplits()); };

  const handleSaveExpense = (data) => { upsertExpense(data); refresh(); setExpModal(null); };
  const handleDelExpense  = (id)   => { deleteExpense(id);   refresh(); setExpModal(null); };
  const handleSaveSplit   = (data) => { upsertSplit(data);   refreshSplits(); setSplitModal(null); };
  const handleDelSplit    = (id)   => { deleteSplit(id);     refreshSplits(); setSplitModal(null); };
  const handleSettle      = (id)   => { settleSplit(id);     refreshSplits(); };

  const label = { fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-faint)' };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', paddingTop: 8, paddingBottom: 96 }}>

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <div style={label}>Track & Split</div>
          <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 26, letterSpacing: '-0.02em', margin: '2px 0 0' }}>
            Expenses
          </h2>
        </div>
        <button
          onClick={() => setExpModal({ expense: null })}
          style={{
            padding: '7px 14px', borderRadius: 10, fontSize: 13, fontWeight: 500,
            background: 'var(--accent-bg)', color: 'var(--accent-bg-text)', border: 'none', cursor: 'pointer',
          }}
        >
          + Add
        </button>
      </div>

      {/* ── Month nav ───────────────────────────────────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 14px', borderRadius: 12,
        background: 'var(--surface)', border: '1px solid var(--line)', marginBottom: 14,
      }}>
        <button onClick={prevMonth} style={{ fontSize: 18, color: 'var(--text-dim)', padding: '0 4px', cursor: 'pointer', lineHeight: 1 }}>‹</button>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'Fraunces, serif', fontSize: 17, letterSpacing: '-0.01em' }}>
            {monthLabel(curYear, curMonth)}
          </div>
          {monthTotal > 0 && (
            <div style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 1 }}>
              {fmtINR(monthTotal)} · {monthExpenses.length} expense{monthExpenses.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>
        <button
          onClick={nextMonth}
          style={{ fontSize: 18, padding: '0 4px', lineHeight: 1, cursor: isCurrentMonth ? 'default' : 'pointer', color: isCurrentMonth ? 'var(--line)' : 'var(--text-dim)' }}
        >›</button>
      </div>

      {monthExpenses.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '48px 24px',
          border: '1px dashed var(--line)', borderRadius: 14,
          color: 'var(--text-faint)', marginBottom: 32,
        }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>💸</div>
          <div style={{ fontSize: 14 }}>No expenses logged for {monthLabel(curYear, curMonth)}</div>
          {isCurrentMonth && (
            <button
              onClick={() => setExpModal({ expense: null })}
              style={{
                marginTop: 14, fontSize: 13, padding: '8px 18px', borderRadius: 10,
                border: '1px solid var(--line)', background: 'transparent',
                color: 'var(--text-dim)', cursor: 'pointer',
              }}
            >
              Add first expense
            </button>
          )}
        </div>
      ) : (
        <>
          {/* ── Insights panel (collapsed by default) ───────────────────── */}
          <InsightsPanel expenses={monthExpenses} year={curYear} month={curMonth} />

          {/* ── Category bar ────────────────────────────────────────────── */}
          <CategoryBar expenses={monthExpenses} />

          {/* ── Day accordion ───────────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 36 }}>
            {dayGroups.map(({ date, items, total }) => {
              const isOpen = openDays.has(date);
              return (
                <div key={date} style={{ borderRadius: 14, border: '1px solid var(--line)', overflow: 'hidden', background: 'var(--surface)' }}>
                  <button
                    type="button"
                    onClick={() => toggleDay(date)}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '12px 16px', background: 'transparent', cursor: 'pointer',
                      borderBottom: isOpen ? '1px solid var(--line)' : 'none', transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-2)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 13, fontWeight: 500 }}>{formatDay(date)}</span>
                      <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>
                        {items.length} item{items.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmtINR(total)}</span>
                      <span style={{
                        fontSize: 12, color: 'var(--text-faint)', display: 'inline-block',
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease',
                      }}>▾</span>
                    </div>
                  </button>

                  <div style={{ maxHeight: isOpen ? `${items.length * 58 + 8}px` : '0', overflow: 'hidden', transition: 'max-height 0.25s ease' }}>
                    {items.map((exp, i) => {
                      const cat = CATEGORIES[exp.category] || CATEGORIES.other;
                      return (
                        <button
                          key={exp.id}
                          type="button"
                          onClick={() => setExpModal({ expense: exp })}
                          style={{
                            width: '100%', display: 'flex', alignItems: 'center', gap: 12,
                            padding: '10px 16px', background: 'transparent', cursor: 'pointer', textAlign: 'left',
                            borderBottom: i < items.length - 1 ? '1px solid var(--line-soft)' : 'none', transition: 'background 0.15s',
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-2)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                        >
                          <div style={{ width: 34, height: 34, borderRadius: 9, flexShrink: 0, background: `${cat.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
                            {cat.emoji}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {exp.description || cat.label}
                            </div>
                            {exp.note && (
                              <div style={{ fontSize: 10.5, color: 'var(--text-faint)', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {exp.note}
                              </div>
                            )}
                          </div>
                          <div style={{ flexShrink: 0, textAlign: 'right' }}>
                            <div style={{ fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmtINR(exp.amount)}</div>
                            <div style={{ fontSize: 9.5, color: cat.color, marginTop: 1 }}>{cat.label}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ── Split & Owed ─────────────────────────────────────────────────────── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div>
            <div style={label}>Shared Money</div>
            <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: 20, letterSpacing: '-0.02em', margin: '2px 0 0' }}>
              Split & Owed
            </h3>
          </div>
          <button
            onClick={() => setSplitModal({ split: null })}
            style={{ fontSize: 12, padding: '6px 13px', borderRadius: 8, border: '1px solid var(--line)', background: 'transparent', color: 'var(--text-dim)', cursor: 'pointer' }}
          >
            + New IOU
          </button>
        </div>

        {activeSplits.length === 0 && (
          <div style={{ textAlign: 'center', padding: '32px 24px', border: '1px dashed var(--line)', borderRadius: 14, color: 'var(--text-faint)', marginBottom: 16 }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>🤝</div>
            <div style={{ fontSize: 13 }}>No outstanding IOUs</div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {activeSplits
            .sort((a, b) => a.date.localeCompare(b.date))
            .map(split => {
              const days = daysSince(split.date);
              const isOwedToMe = split.direction === 'lent';
              return (
                <div key={split.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 14, background: 'var(--surface)', border: '1px solid var(--line)' }}>
                  <Avatar name={split.name} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                      <span style={{ fontSize: 14, fontWeight: 600 }}>{split.name}</span>
                      <DaysChip days={days} />
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-faint)' }}>
                      {isOwedToMe ? 'Owes you' : 'You owe'}{' '}
                      <span style={{ color: isOwedToMe ? 'var(--positive)' : 'var(--negative)', fontWeight: 600 }}>
                        {fmtINR(split.amount)}
                      </span>
                      {split.description ? ` · ${split.description}` : ''}
                    </div>
                    {split.note && <div style={{ fontSize: 10.5, color: 'var(--text-faint)', marginTop: 2 }}>{split.note}</div>}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                    <button
                      onClick={() => handleSettle(split.id)}
                      style={{ fontSize: 11, padding: '4px 10px', borderRadius: 6, border: '1px solid var(--line)', background: 'transparent', color: 'var(--text-dim)', cursor: 'pointer', whiteSpace: 'nowrap' }}
                    >
                      ✓ Settle
                    </button>
                    <button onClick={() => setSplitModal({ split })} style={{ fontSize: 10, color: 'var(--text-faint)', cursor: 'pointer', padding: 0 }}>
                      Edit
                    </button>
                  </div>
                </div>
              );
            })}
        </div>

        {settledSplits.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <button
              onClick={() => setShowSettled(s => !s)}
              style={{ fontSize: 12, color: 'var(--text-faint)', cursor: 'pointer', padding: '6px 0', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <span style={{ transform: showSettled ? 'rotate(90deg)' : 'rotate(0deg)', display: 'inline-block', transition: 'transform 0.2s' }}>›</span>
              {showSettled ? 'Hide' : 'Show'} {settledSplits.length} settled
            </button>
            {showSettled && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                {settledSplits.map(split => {
                  const isOwedToMe = split.direction === 'lent';
                  return (
                    <button
                      key={split.id}
                      type="button"
                      onClick={() => setSplitModal({ split })}
                      style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, background: 'transparent', border: '1px solid var(--line)', cursor: 'pointer', textAlign: 'left', opacity: 0.5, transition: 'opacity 0.15s' }}
                      onMouseEnter={e => { e.currentTarget.style.opacity = '0.8'; }}
                      onMouseLeave={e => { e.currentTarget.style.opacity = '0.5'; }}
                    >
                      <Avatar name={split.name} size={30} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ fontSize: 13, fontWeight: 500 }}>{split.name}</span>
                        {split.description && <span style={{ fontSize: 11.5, color: 'var(--text-faint)', marginLeft: 8 }}>{split.description}</span>}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: isOwedToMe ? 'var(--positive)' : 'var(--negative)', textDecoration: 'line-through', opacity: 0.7 }}>
                        {fmtINR(split.amount)}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {expModal && (
        <ExpenseModal expense={expModal.expense} onSave={handleSaveExpense} onDelete={handleDelExpense} onClose={() => setExpModal(null)} />
      )}
      {splitModal && (
        <SplitModal split={splitModal.split} onSave={handleSaveSplit} onDelete={handleDelSplit} onClose={() => setSplitModal(null)} />
      )}
    </div>
  );
}
