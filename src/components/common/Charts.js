import React from 'react';
import { money, moneyShort, MONTHS } from 'utils/business';

export const PeriodPicker = ({ years, year, month, onYear, onMonth }) => (
  <div className="period">
    <select aria-label="Year" value={year} onChange={e => onYear(Number(e.target.value))}>
      {years.map(y => <option key={y} value={y}>{y}</option>)}
    </select>
    <select aria-label="Month" value={month} onChange={e => onMonth(e.target.value)}>
      <option value="">Whole year</option>
      {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
    </select>
  </div>
);

// Rounds up to a number that splits into four easy steps.
export const niceMax = (value) => {
  if (value <= 0) return 4;
  const unit = 10 ** Math.floor(Math.log10(value));
  return [1, 1.2, 1.6, 2, 2.4, 3.2, 4, 6, 8, 10].find(step => value <= step * unit) * unit;
};

// Bars for revenue and profit. Choosing a month filters the page.
export function MonthChart({ rows, year, selected, onSelect }) {
  const top = niceMax(Math.max(...rows.map(r => Math.max(Number(r.revenue), Number(r.profit)))));
  const lowest = Math.min(0, ...rows.map(r => Number(r.profit)));
  const bottom = lowest < 0 ? -niceMax(-lowest) : 0;
  const place = (value) => ((value - bottom) / (top - bottom)) * 100;
  const ticks = [0, 1, 2, 3, 4].map(i => (top * i) / 4);
  if (bottom) ticks.unshift(bottom);

  const bar = (raw) => {
    const value = Number(raw);
    return value < 0
      ? { className: 'loss', style: { bottom: `calc(30px + (100% - 30px) * ${place(value) / 100})`, height: `calc((100% - 30px) * ${(place(0) - place(value)) / 100})` } }
      : { style: { bottom: `calc(30px + (100% - 30px) * ${place(0) / 100})`, height: `calc((100% - 30px) * ${(place(value) - place(0)) / 100})` } };
  };

  return (
    <>
      <p className="months-key">
        <span><i style={{ background: 'var(--bar-1)' }} />Revenue</span>
        <span><i style={{ background: 'var(--bar-2)' }} />Profit</span>
        <span>Choose a month to see only that month.</span>
      </p>
      <div className="months">
        <div className="months-scale" aria-hidden="true">
          {ticks.map(t => <span key={t} style={{ bottom: `${place(t)}%` }}>{moneyShort(t)}</span>)}
        </div>
        <div className="months-plot" role="group" aria-label={`Revenue and profit by month, ${year}`}>
          {ticks.map(t => <i key={t} className={t === 0 ? 'zero' : ''} style={{ bottom: `${place(t)}%` }} />)}
          <div className="months-cols">
            {rows.map(r => {
              const name = MONTHS[r.month - 1];
              const active = Number(selected) === r.month;
              return (
                <button key={r.month} type="button" className="month" aria-pressed={active}
                  aria-label={`${name}: revenue ${money(r.revenue)}, profit ${money(r.profit)}`}
                  onClick={() => onSelect(active ? '' : String(r.month))}>
                  <b {...bar(r.revenue)} /><b {...bar(r.profit)} /><em>{name}</em>
                  <span className="tip">{name} {year}<br />Revenue {money(r.revenue)}<br />Profit {money(r.profit)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

export function BarRows({ rows, format, color, share }) {
  if (!rows.length) return <p className="muted">Nothing sold in this period.</p>;
  const values = rows.map(r => Number(r.value));
  const max = Math.max(...values, 1);
  const total = values.reduce((a, b) => a + b, 0) || 1;
  return (
    <ol className="rows" style={{ '--bar': color }}>
      {rows.map((r, i) => (
        <li key={r.id ?? r.name}>
          <div>
            <span>{r.name}</span>
            <strong>{format(r.value)}{share && <small>{Math.round((values[i] / total) * 100)}%</small>}</strong>
          </div>
          <div className="track"><i style={{ width: `${Math.max(0, (values[i] / max) * 100)}%` }} /></div>
        </li>
      ))}
    </ol>
  );
}

export const Sheet = ({ title, note, action, children }) => (
  <section className="sheet">
    <div className="sheet-head"><h2>{title}</h2>{action || (note && <p>{note}</p>)}</div>
    {children}
  </section>
);
