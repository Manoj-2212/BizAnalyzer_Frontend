import React from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import { PALETTE } from 'utils/business';

export const tooltipStyle = {
  contentStyle: {
    background: '#111827', border: '1px solid #2d3748', borderRadius: 12, fontSize: 13
  },
  labelStyle: { color: '#94a3b8', marginBottom: 4 },
  itemStyle: { color: '#f1f5f9' }
};

export const axis = {
  axisLine: false, tickLine: false, tick: { fill: '#94a3b8', fontSize: 12 }
};

const shorten = (text) => (text.length > 20 ? `${text.slice(0, 19)}…` : text);

export const Panel = ({ title, subtitle, action, className = '', children }) => (
  <section className={`panel chart-panel ${className}`}>
    <div className="panel-heading">
      <div>
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
    {children}
  </section>
);

export function Donut({ rows, format }) {
  const total = rows.reduce((sum, r) => sum + Number(r.value), 0);
  if (!total) return <p className="muted chart-empty">Nothing to show for this period.</p>;
  return (
    <>
      <ResponsiveContainer width="100%" height={210}>
        <PieChart>
          <Pie data={rows} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92}
            paddingAngle={2} stroke="none" animationBegin={0} animationDuration={500}>
            {rows.map((r, i) => <Cell key={r.name} fill={PALETTE[i % PALETTE.length]} />)}
          </Pie>
          <Tooltip formatter={format} {...tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>
      <ul className="legend-list">
        {rows.map((r, i) => (
          <li key={r.name}>
            <span><i style={{ background: PALETTE[i % PALETTE.length] }} />{r.name}</span>
            <b>{format(r.value)} <small>{((r.value / total) * 100).toFixed(0)}%</small></b>
          </li>
        ))}
      </ul>
    </>
  );
}

export function BarList({ rows, dataKey, name, format, color, height = 290 }) {
  if (!rows.length) return <p className="muted chart-empty">Nothing to show for this period.</p>;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} layout="vertical" margin={{ left: 0, right: 16 }}>
        <CartesianGrid stroke="var(--chart-grid)" horizontal={false} />
        <XAxis type="number" {...axis} tickFormatter={format} allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={140} {...axis} tickFormatter={shorten} interval={0} />
        <Tooltip formatter={format} cursor={{ fill: 'rgba(255,255,255,0.04)' }} {...tooltipStyle} />
        <Bar dataKey={dataKey} name={name} fill={color} radius={[0, 6, 6, 0]} barSize={18} animationDuration={500} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export const PeriodPicker = ({ years, year, month, onYear, onMonth, months }) => (
  <div className="filter-row">
    <select aria-label="Year" value={year} onChange={e => onYear(Number(e.target.value))}>
      {years.map(y => <option key={y} value={y}>{y}</option>)}
    </select>
    <select aria-label="Month" value={month} onChange={e => onMonth(e.target.value)}>
      <option value="">All months</option>
      {months.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
    </select>
  </div>
);
