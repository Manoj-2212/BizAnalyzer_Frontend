import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award, Download, Percent, PiggyBank, RefreshCw, ShoppingCart, TimerOff, TrendingDown, TrendingUp
} from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import { useAnalytics } from 'hooks/useAnalytics';
import {
  axis, BarList, Donut, Panel, PeriodPicker, tooltipStyle
} from 'components/common/Charts';
import { LoadError, PageSkeleton } from 'components/common/Status';
import {
  count, downloadCsv, money, moneyShort, MONTHS, paymentLabel, topWithOthers
} from 'utils/business';

const Ranking = ({ icon: Icon, color, title, subtitle, rows, empty, children }) => (
  <div className="panel ranking">
    <div className="ranking-head">
      <span className="metric-icon" style={{ '--metric-color': color }}><Icon size={18} /></span>
      <div><h3>{title}</h3><p>{subtitle}</p></div>
    </div>
    {rows.length
      ? <ol>{rows.map(r => (
          <li key={r.id}>
            <div><b>{r.name}</b>{r.detail && <small>{r.detail}</small>}</div>
            <span style={{ color, background: `${color}1f` }}>{r.value}</span>
          </li>
        ))}</ol>
      : <p className="muted">{empty}</p>}
    {children}
  </div>
);

export default function Reports() {
  const { data, error, busy, year, month, refresh, picker } = useAnalytics();
  const period = month ? `${MONTHS[month - 1]} ${year}` : String(year);

  const exportReport = () => downloadCsv(`BizAnalyzer_report_${period.replace(' ', '_')}.csv`, [
    ['Period', period],
    ['Revenue', data.totals.revenue], ['Profit', data.totals.profit],
    ['Orders', data.totals.orders], ['Units sold', data.totals.units], [],
    [`Month (${year})`, 'Revenue', 'Profit', 'Orders'],
    ...data.monthly.map(m => [MONTHS[m.month - 1], m.revenue, m.profit, m.orders]), [],
    ['Category', 'Revenue'], ...data.categoryRevenue.map(c => [c.name, c.value]), [],
    ['Payment method', 'Revenue'], ...data.paymentRevenue.map(p => [paymentLabel(p.name), p.value])
  ]);

  const header = (
    <div className="page-top">
      <div className="page-header">
        <h1>Reports & Insights</h1>
        <p>What sells, what does not, and how the money comes in</p>
      </div>
      <div className="page-actions">
        <PeriodPicker {...picker} months={MONTHS} />
        <button className="btn btn-outline" onClick={refresh} disabled={busy} aria-label="Refresh reports">
          <RefreshCw size={17} className={busy ? 'animate-spin' : ''} />
        </button>
        <button className="btn btn-primary" onClick={exportReport} disabled={!data}><Download size={16} /> Export CSV</button>
      </div>
    </div>
  );

  if (!data) {
    return <div className="fade-in">{header}{error ? <LoadError onRetry={refresh} /> : <PageSkeleton />}</div>;
  }

  const { totals } = data;
  const monthly = data.monthly.map(m => ({ ...m, name: MONTHS[m.month - 1] }));
  const cards = [
    ['Revenue', money(totals.revenue), TrendingUp, '#8b7cff'],
    ['Profit', money(totals.profit), PiggyBank, '#27c9a5'],
    ['Margin', `${totals.revenue > 0 ? ((totals.profit / totals.revenue) * 100).toFixed(1) : 0}%`, Percent, '#f6b94a'],
    ['Average order', money(totals.orders ? totals.revenue / totals.orders : 0), ShoppingCart, '#55b8e8']
  ];

  return (
    <div className="fade-in" aria-busy={busy}>
      {header}
      <div className="analytics-page">
        <div className="metric-grid">
          {cards.map(([label, value, Icon, color]) => (
            <div className="metric-card" key={label}>
              <div className="metric-top">
                <span className="metric-label">{label}</span>
                <span className="metric-icon" style={{ '--metric-color': color }}><Icon size={18} /></span>
              </div>
              <div className="metric-value">{value}</div>
            </div>
          ))}
        </div>

        <div className="analytics-grid main-charts">
          <Panel title="Monthly trend" subtitle={`Revenue and profit, ${year}`}>
            <ResponsiveContainer width="100%" height={330}>
              <BarChart data={monthly} barGap={2}>
                <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="name" {...axis} />
                <YAxis {...axis} tickFormatter={moneyShort} width={58} />
                <Tooltip formatter={money} cursor={{ fill: 'rgba(255,255,255,0.04)' }} {...tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="revenue" name="Revenue" fill="#8b7cff" radius={[4, 4, 0, 0]} animationDuration={500} />
                <Bar dataKey="profit" name="Profit" fill="#27c9a5" radius={[4, 4, 0, 0]} animationDuration={500} />
              </BarChart>
            </ResponsiveContainer>
          </Panel>
          <Panel title="Payment methods" subtitle={period}>
            <Donut rows={data.paymentRevenue.map(p => ({ ...p, name: paymentLabel(p.name) }))} format={money} />
          </Panel>
        </div>

        <div className="grid-2">
          <Panel title="Revenue by category" subtitle={period}>
            <BarList rows={data.categoryRevenue.slice(0, 8)} dataKey="value" name="Revenue" format={moneyShort} color="#27c9a5" height={330} />
          </Panel>
          <Panel title="Stock by category" subtitle="Units in stock now">
            <BarList rows={topWithOthers(data.stockByCategory, 7)} dataKey="value" name="Units" format={count} color="#f6b94a" height={330} />
          </Panel>
        </div>

        <div className="grid-3">
          <Ranking icon={Award} color="#a99cff" title="Most sold" subtitle={`Units, ${period}`} empty="No sales in this period."
            rows={data.topProducts.map(p => ({ ...p, value: count(p.units) }))} />
          <Ranking icon={TrendingDown} color="#fbbf24" title="Slow movers" subtitle={`Fewest units, ${period}`} empty="No sales in this period."
            rows={data.slowMovers.map(p => ({ ...p, value: count(p.units) }))} />
          <Ranking icon={TimerOff} color="#f87171" title="Not selling" subtitle={`No sales in ${period}, most stock first`} empty="Every product sold in this period."
            rows={data.unsoldProducts.map(p => ({ ...p, detail: p.category, value: `${count(p.stock)} in stock` }))}>
            {data.unsoldCount > data.unsoldProducts.length && (
              <Link className="text-link" to="/inventory?sort=sold-asc">See all {count(data.unsoldCount)}</Link>
            )}
          </Ranking>
        </div>
      </div>
    </div>
  );
}
