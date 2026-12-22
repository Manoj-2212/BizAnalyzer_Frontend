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

// A smooth line that never rises above or dips below its points.
export const smoothPath = (points) => {
  const n = points.length;
  if (n < 2) return '';
  const slope = points.slice(1).map((p, i) => (p[1] - points[i][1]) / (p[0] - points[i][0]));
  const tangent = points.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    const [a, b] = [slope[i - 1], slope[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return points.slice(1).reduce((path, p, i) => {
    const from = points[i];
    const third = (p[0] - from[0]) / 3;
    return `${path}C${from[0] + third} ${from[1] + tangent[i] * third} ${p[0] - third} ${p[1] - tangent[i + 1] * third} ${p[0]} ${p[1]}`;
  }, `M${points[0][0]} ${points[0][1]}`);
};

export function Sparkline({ values, color, id }) {
  const max = Math.max(...values, 1);
  const min = Math.min(0, ...values);
  const line = smoothPath(values.map((v, i) => [(i / (values.length - 1)) * 100, 28 - ((v - min) / (max - min)) * 24]));
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor={color} stopOpacity=".35" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={`${line}L100 30L0 30Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const DONUT = ['var(--violet)', 'var(--mint)', 'var(--lamp)', 'var(--coral)', 'var(--sky)', 'var(--pink)', 'var(--lime)'];

export function Donut({ rows, total, label, format }) {
  const sum = rows.reduce((a, r) => a + Number(r.value), 0);
  if (!sum) return <p className="muted">Nothing sold in this period.</p>;
  const length = 2 * Math.PI * 42;
  let start = 0;
  return (
    <>
      <div className="donut">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {rows.map((r, i) => {
            const size = (Number(r.value) / sum) * length;
            const offset = -start;
            start += size;
            return <circle key={r.name} cx="50" cy="50" r="42" stroke={DONUT[i % DONUT.length]} strokeDasharray={`${Math.max(size - 1.2, 0.5)} ${length}`} strokeDashoffset={offset} />;
          })}
        </svg>
        <p><b>{total}</b>{label}</p>
      </div>
      <ul className="legend">
        {rows.map((r, i) => (
          <li key={r.name}><i style={{ background: DONUT[i % DONUT.length] }} /><span>{r.name}</span><b>{format(r.value)}</b><small>{Math.round((r.value / sum) * 100)}%</small></li>
        ))}
      </ul>
    </>
  );
}

// Revenue and profit by month. Choosing a month filters the page.
export function MonthChart({ rows, year, selected, onSelect, lines }) {
  const top = niceMax(Math.max(...rows.map(r => Math.max(Number(r.revenue), Number(r.profit)))));
  const lowest = Math.min(0, ...rows.map(r => Number(r.profit)));
  const bottom = lowest < 0 ? -niceMax(-lowest) : 0;
  const place = (value) => ((value - bottom) / (top - bottom)) * 100;
  const ticks = [0, 1, 2, 3, 4].map(i => (top * i) / 4);
  if (bottom) ticks.unshift(bottom);

  const point = (field) => rows.map((r, i) => [((i + 0.5) / 12) * 100, 100 - place(Number(r[field]))]);
  const revenueLine = smoothPath(point('revenue'));
  const dot = (value, color) => ({ background: color, bottom: `calc(30px + (100% - 30px) * ${place(Number(value)) / 100})` });

  const bar = (raw) => {
    const value = Number(raw);
    return value < 0
      ? { className: 'loss', style: { bottom: `calc(30px + (100% - 30px) * ${place(value) / 100})`, height: `calc((100% - 30px) * ${(place(0) - place(value)) / 100})` } }
      : { style: { bottom: `calc(30px + (100% - 30px) * ${place(0) / 100})`, height: `calc((100% - 30px) * ${(place(value) - place(0)) / 100})` } };
  };

  return (
    <>
      <p className="months-key">
        <span><i style={{ background: 'var(--violet)' }} />Revenue</span>
        <span><i style={{ background: 'var(--mint)' }} />Profit</span>
        <span>Choose a month to see only that month.</span>
      </p>
      <div className={`months ${lines ? 'lines-only' : ''}`}>
        <div className="months-scale" aria-hidden="true">
          {ticks.map(t => <span key={t} style={{ bottom: `${place(t)}%` }}>{moneyShort(t)}</span>)}
        </div>
        <div className="months-plot" role="group" aria-label={`Revenue and profit by month, ${year}`}>
          {ticks.map(t => <i key={t} className={t === 0 ? 'zero' : ''} style={{ bottom: `${place(t)}%` }} />)}
          {lines && (
            <svg className="trend" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <defs><linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--violet)" stopOpacity=".45" /><stop offset="1" stopColor="var(--violet)" stopOpacity="0" /></linearGradient></defs>
              <path d={`${revenueLine}V${100 - place(0)}H${100 / 24}Z`} style={{ fill: 'url(#trend-fill)' }} />
              <path d={revenueLine} stroke="var(--violet)" />
              <path d={smoothPath(point('profit'))} stroke="var(--mint)" />
            </svg>
          )}
          <div className="months-cols">
            {rows.map(r => {
              const name = MONTHS[r.month - 1];
              const active = Number(selected) === r.month;
              return (
                <button key={r.month} type="button" className="month" aria-pressed={active}
                  aria-label={`${name}: revenue ${money(r.revenue)}, profit ${money(r.profit)}`}
                  onClick={() => onSelect(active ? '' : String(r.month))}>
                  {lines
                    ? <><u style={dot(r.revenue, 'var(--violet)')} /><u style={dot(r.profit, 'var(--mint)')} /></>
                    : <><b {...bar(r.revenue)} /><b {...bar(r.profit)} /></>}
                  <em>{name}</em>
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
