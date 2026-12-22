import React from 'react';
import { Link } from 'react-router-dom';
import { PackageX, Plus, RefreshCw, TimerOff, TriangleAlert, Warehouse } from 'lucide-react';
import shop from 'assets/shop-night.svg';
import { useAnalytics } from 'hooks/useAnalytics';
import { BarRows, Donut, MonthChart, PeriodPicker, Sheet, Sparkline } from 'components/common/Charts';
import { LoadError, PageSkeleton } from 'components/common/Status';
import {
  count, money, moneyShort, MONTHS, paymentColor, paymentLabel, percentChange, shortDate, topWithOthers
} from 'utils/business';

const compare = (change, label) => {
  if (change == null) return `No sales in ${label} to compare with`;
  if (Math.abs(change) < 0.05) return `Same as ${label}`;
  return `${Math.abs(change).toFixed(1)}% ${change > 0 ? 'more' : 'less'} than ${label}`;
};

const Needs = ({ inventory, unsold, period }) => {
  const items = [
    ['/inventory?stock=out', PackageX, 'var(--coral)', count(inventory.outOfStock), 'out of stock'],
    ['/inventory?stock=needs', TriangleAlert, 'var(--lamp)', count(inventory.lowStock - inventory.outOfStock), 'running low'],
    ['/inventory?sort=sold-asc', TimerOff, 'var(--sky)', count(unsold), `not sold in ${period}`],
    ['/inventory', Warehouse, 'var(--mint)', moneyShort(inventory.value), 'of stock, at cost']
  ];
  return (
    <nav className="needs" aria-label="Stock">
      {items.map(([to, Icon, color, value, label]) => (
        <Link key={to} to={to} style={{ '--tile': color }}><span className="tile"><Icon size={21} /></span><span><strong>{value}</strong>{label}</span></Link>
      ))}
    </nav>
  );
};

const Kpi = ({ label, value, note, tone, values, color, id }) => (
  <div className="kpi">
    <p>{label}</p><strong>{value}</strong><small className={tone}>{note}</small>
    <Sparkline values={values} color={color} id={id} />
  </div>
);

export default function Dashboard() {
  const { data, error, busy, year, month, refresh, picker } = useAnalytics();
  const period = month ? `${MONTHS[month - 1]} ${year}` : String(year);
  const before = month ? `${MONTHS[month - 1]} ${year - 1}` : String(year - 1);
  const today = data?.today;

  const header = (
    <header className="today">
      <img src={shop} alt="" />
      <div>
        <p>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1>{!today ? 'Opening the shop' : today.orders ? `${money(today.revenue)} today` : 'No sales yet today'}</h1>
        <p>{today?.orders > 0 ? `from ${count(today.orders)} ${today.orders === 1 ? 'sale' : 'sales'}` : 'Your next sale will show here.'}</p>
        <div className="page-actions">
          <Link className="btn btn-primary" to="/sales?new=1"><Plus size={18} /> New sale</Link>
          <button className="btn btn-outline" onClick={refresh} disabled={busy}><RefreshCw size={17} className={busy ? 'animate-spin' : ''} /> {busy ? 'Updating' : 'Refresh'}</button>
        </div>
      </div>
    </header>
  );

  if (!data) return <>{header}{error ? <LoadError onRetry={refresh} /> : <PageSkeleton />}</>;

  const { totals } = data;
  const series = (field) => data.monthly.map(m => Number(m[field]));
  const change = percentChange(totals.revenue, data.previousRevenue);

  return (
    <div aria-busy={busy}>
      {header}
      <Needs inventory={data.inventory} unsold={data.unsoldCount} period={period} />
      <div className="section-head"><h2>Accounts for {period}</h2><PeriodPicker {...picker} /></div>
      <div className="kpis">
        <Kpi id="k1" label="Revenue" value={money(totals.revenue)} note={compare(change, before)} tone={change == null ? '' : change >= 0 ? 'up' : 'down'} values={series('revenue')} color="var(--violet)" />
        <Kpi id="k2" label="Profit" value={money(totals.profit)} note={`${totals.revenue > 0 ? ((totals.profit / totals.revenue) * 100).toFixed(1) : 0}% of revenue`} values={series('profit')} color="var(--mint)" />
        <Kpi id="k3" label="Sales" value={count(totals.orders)} note={`${count(totals.customers)} customers`} values={series('orders')} color="var(--lamp)" />
        <Kpi id="k4" label="Average sale" value={money(totals.orders ? totals.revenue / totals.orders : 0)} note={`${count(totals.units)} units sold`} values={data.monthly.map(m => (m.orders ? m.revenue / m.orders : 0))} color="var(--sky)" />
      </div>

      <div className="stack">
        <div className="wide-left">
          <section className="sheet statement">
            <div className="sheet-head"><h2>Revenue and profit</h2><p>{year}</p></div>
            <MonthChart lines rows={data.monthly} year={year} selected={month} onSelect={picker.onMonth} />
          </section>
          <Sheet title="Where the money came from" note={period}>
            <Donut rows={topWithOthers(data.categoryRevenue, 5)} total={moneyShort(totals.revenue)} label="revenue" format={money} />
          </Sheet>
        </div>

        <div className="wide-right">
          <Sheet title="Best sellers" note={`Units, ${period}`}>
            <BarRows rows={data.topProducts.slice(0, 7).map(p => ({ ...p, value: p.units }))} format={count} color="var(--lamp)" />
          </Sheet>
        <section className="card flush">
          <div className="sheet-head" style={{ padding: '18px 16px 0', margin: 0 }}><h2>Latest sales</h2><Link className="text-link" to="/sales">All sales</Link></div>
          <div className="table-container">
            <table className="stack-table">
              <thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Paid by</th><th className="align-right">Total</th><th className="align-right">Profit</th></tr></thead>
              <tbody>
                {data.recentSales.map(s => (
                  <tr key={s.id}>
                    <td className="invoice-code">{s.invoiceNumber}</td>
                    <td data-label="Customer">{s.customerName || 'Walk-in'}</td>
                    <td data-label="Date" className="nowrap">{shortDate(s.saleDate)}</td>
                    <td data-label="Paid by"><span className="pay" style={{ '--tile': paymentColor(s.paymentMethod) }}>{paymentLabel(s.paymentMethod)}</span></td>
                    <td data-label="Total" className="align-right amount-cell">{money(s.totalAmount)}</td>
                    <td data-label="Profit" className={`align-right ${s.profit < 0 ? 'loss-cell' : 'profit-cell'}`}>{money(s.profit)}</td>
                  </tr>
                ))}
                {!data.recentSales.length && <tr><td colSpan={6} className="muted table-empty">No sales in {period}.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
        </div>
      </div>
    </div>
  );
}
