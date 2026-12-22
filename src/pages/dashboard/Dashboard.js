import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, BarChart3, CircleDollarSign,
  Package, Plus, RefreshCw, ShoppingBag, Sparkles, Users, Wallet
} from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import { useAnalytics } from 'hooks/useAnalytics';
import {
  axis, BarList, Donut, Panel, PeriodPicker, tooltipStyle
} from 'components/common/Charts';
import { LoadError, PageSkeleton } from 'components/common/Status';
import {
  count, formatPercent, money, moneyShort, MONTHS, paymentLabel, percentChange, shortDate, topWithOthers
} from 'utils/business';

const Metric = ({ label, value, icon: Icon, color, note, trend, to }) => {
  const Trend = trend >= 0 ? ArrowUpRight : ArrowDownRight;
  const body = (
    <>
      <div className="metric-top">
        <span className="metric-label">{label}</span>
        <span className="metric-icon" style={{ '--metric-color': color }}><Icon size={19} /></span>
      </div>
      <div className="metric-value">{value}</div>
      <div className={`metric-trend ${trend == null ? '' : trend >= 0 ? 'positive' : 'negative'}`}>
        {trend != null && <Trend size={14} />}{note}
      </div>
    </>
  );
  return to
    ? <Link className="metric-card" to={to}>{body}</Link>
    : <div className="metric-card">{body}</div>;
};

export default function Dashboard() {
  const { data, error, busy, year, month, refresh, picker } = useAnalytics();
  const period = month ? `${MONTHS[month - 1]} ${year}` : String(year);

  const header = (
    <>
      <div className="dashboard-hero">
        <div>
          <div className="eyebrow"><Sparkles size={14} /> BUSINESS INTELLIGENCE</div>
          <h1>Good business starts with <span>clear numbers.</span></h1>
          <p>
            {data
              ? <>Today: <b>{money(data.today.revenue)}</b> from <b>{count(data.today.orders)}</b> {data.today.orders === 1 ? 'order' : 'orders'}.</>
              : 'Revenue, profit, stock and customers at a glance.'}
          </p>
        </div>
        <div className="hero-actions">
          <button className="btn btn-outline" onClick={refresh} disabled={busy}>
            <RefreshCw size={16} className={busy ? 'animate-spin' : ''} /> Refresh
          </button>
          <Link className="btn btn-primary" to="/sales?new=1"><Plus size={16} /> New sale</Link>
        </div>
      </div>
      <div className="analytics-toolbar">
        <div className="data-context"><span className="status-dot live" /> {busy ? 'Updating...' : 'Live business data'}</div>
        <PeriodPicker {...picker} months={MONTHS} />
      </div>
    </>
  );

  if (!data) {
    return (
      <div className="fade-in analytics-page">
        {header}
        {error ? <LoadError onRetry={refresh} /> : <PageSkeleton />}
      </div>
    );
  }

  const { totals, inventory } = data;
  const change = percentChange(totals.revenue, data.previousRevenue);
  const growth = percentChange(data.yearRevenue, data.previousYearRevenue);
  const larger = Math.max(Number(data.yearRevenue), Number(data.previousYearRevenue)) || 1;
  const monthly = data.monthly.map(m => ({ ...m, name: MONTHS[m.month - 1] }));

  return (
    <div className="fade-in analytics-page" aria-busy={busy}>
      {header}

      <div className="metric-grid">
        <Metric label="Gross revenue" value={money(totals.revenue)} icon={CircleDollarSign} color="#8b7cff"
          trend={change} note={change == null ? `No data for ${year - 1}` : `${formatPercent(change)} vs ${year - 1}`} />
        <Metric label="Net profit" value={money(totals.profit)} icon={Wallet} color="#27c9a5"
          note={`${totals.revenue > 0 ? ((totals.profit / totals.revenue) * 100).toFixed(1) : 0}% margin`} />
        <Metric label="Orders" value={count(totals.orders)} icon={ShoppingBag} color="#f6b94a"
          note={`${count(totals.units)} units sold`} to="/sales" />
        <Metric label="Average order" value={money(totals.orders ? totals.revenue / totals.orders : 0)}
          icon={Activity} color="#55b8e8" note="Revenue per order" />
        <Metric label="Products" value={count(inventory.products)} icon={Package} color="#b38af5"
          note={`${inventory.categories} categories`} to="/inventory" />
        <Metric label="Stock value" value={money(inventory.value)} icon={BarChart3} color="#e58bb5" note="At cost price" />
        <Metric label="Low stock" value={count(inventory.lowStock)} icon={AlertTriangle} color="#f0788b"
          note={`${count(inventory.outOfStock)} out of stock`} to="/alerts" />
        <Metric label="Customers" value={count(totals.customers)} icon={Users} color="#82c66b" note={`In ${period}`} />
      </div>

      <div className="analytics-grid main-charts">
        <Panel title="Revenue and profit" subtitle={`Month by month, ${year}`}>
          <div className="chart-legend">
            <span><i style={{ background: '#8b7cff' }} />Revenue</span>
            <span><i style={{ background: '#27c9a5' }} />Profit</span>
          </div>
          <ResponsiveContainer width="100%" height={330}>
            <AreaChart data={monthly} margin={{ left: 0, right: 8 }}>
              <defs>
                <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b7cff" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#8b7cff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
              <XAxis dataKey="name" {...axis} />
              <YAxis {...axis} tickFormatter={moneyShort} width={58} />
              <Tooltip formatter={money} {...tooltipStyle} />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#8b7cff" strokeWidth={3} fill="url(#revFill)" animationDuration={500} />
              <Area type="monotone" dataKey="profit" name="Profit" stroke="#27c9a5" strokeWidth={2.5} fill="transparent" animationDuration={500} />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Revenue by category" subtitle={period}>
          <Donut rows={topWithOthers(data.categoryRevenue, 5)} format={money} />
        </Panel>
      </div>

      <div className="analytics-grid lower-charts">
        <Panel title="Best-selling products" subtitle={`Units sold, ${period}`}>
          <BarList rows={data.topProducts.slice(0, 6)} dataKey="units" name="Units sold" format={count} color="#55b8e8" />
        </Panel>
        <Panel title="This year and last year" subtitle="Full-year revenue">
          {[[year, data.yearRevenue, '#8b7cff'], [year - 1, data.previousYearRevenue, '#64748b']].map(([y, value, color]) => (
            <div className="compare-row" key={y}>
              <div><span>{y}</span><strong>{money(value)}</strong></div>
              <div className="compare-bar"><span style={{ width: `${(Number(value) / larger) * 100}%`, background: color }} /></div>
            </div>
          ))}
          <div className={`growth-callout ${(growth ?? 0) >= 0 ? 'positive' : 'negative'}`}>
            {growth == null ? 'No comparison yet' : formatPercent(growth)}
            <small>{growth == null ? `There are no sales in ${year - 1}.` : `${year} compared with ${year - 1}`}</small>
          </div>
        </Panel>
      </div>

      <Panel title="Recent sales" subtitle={period} className="table-panel"
        action={<Link className="text-link" to="/sales">See all sales</Link>}>
        <div className="table-container">
          <table>
            <thead>
              <tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Items</th><th>Payment</th>
                <th className="align-right">Total</th><th className="align-right">Profit</th></tr>
            </thead>
            <tbody>
              {data.recentSales.map(s => (
                <tr key={s.id}>
                  <td className="invoice-code">{s.invoiceNumber}</td>
                  <td>{s.customerName || 'Walk-in'}</td>
                  <td className="nowrap">{shortDate(s.saleDate)}</td>
                  <td>{count(s.units)}</td>
                  <td><span className="payment-pill">{paymentLabel(s.paymentMethod)}</span></td>
                  <td className="align-right amount-cell">{money(s.totalAmount)}</td>
                  <td className={`align-right ${s.profit < 0 ? 'loss-cell' : 'profit-cell'}`}>{money(s.profit)}</td>
                </tr>
              ))}
              {!data.recentSales.length && <tr><td colSpan={7} className="muted table-empty">No sales in this period.</td></tr>}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
