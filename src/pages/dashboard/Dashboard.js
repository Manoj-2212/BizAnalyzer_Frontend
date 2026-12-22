import React from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { useAnalytics } from 'hooks/useAnalytics';
import { BarRows, MonthChart, PeriodPicker, Sheet } from 'components/common/Charts';
import { LoadError, PageSkeleton } from 'components/common/Status';
import {
  count, money, MONTHS, paymentLabel, percentChange, shortDate, topWithOthers
} from 'utils/business';

const compare = (change, label) => {
  if (change == null) return `No sales in ${label} to compare with`;
  if (Math.abs(change) < 0.05) return `Same as ${label}`;
  return `${Math.abs(change).toFixed(1)}% ${change > 0 ? 'more' : 'less'} than ${label}`;
};

const Needs = ({ inventory, unsold, period }) => {
  const low = inventory.lowStock - inventory.outOfStock;
  return (
    <nav className="needs" aria-label="Needs attention">
      <Link to="/inventory?stock=out"><strong className={inventory.outOfStock ? 'bad' : ''}>{count(inventory.outOfStock)}</strong><span>out of stock<small>Restock now</small></span></Link>
      <Link to="/inventory?stock=needs"><strong className={low ? 'warn' : ''}>{count(low)}</strong><span>running low<small>See what to order</small></span></Link>
      <Link to="/inventory?sort=sold-asc"><strong>{count(unsold)}</strong><span>not sold in {period}<small>Review these products</small></span></Link>
    </nav>
  );
};

export default function Dashboard() {
  const { data, error, busy, year, month, refresh, picker } = useAnalytics();
  const period = month ? `${MONTHS[month - 1]} ${year}` : String(year);
  const before = month ? `${MONTHS[month - 1]} ${year - 1}` : String(year - 1);
  const today = data?.today;

  const header = (
    <header className="today">
      <div>
        <p>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1>{!today ? 'Opening the book' : today.orders ? `${money(today.revenue)} today` : 'No sales yet today'}</h1>
        {today?.orders > 0 && <p>from {count(today.orders)} {today.orders === 1 ? 'sale' : 'sales'}</p>}
      </div>
      <div className="page-actions">
        <button className="btn btn-outline" onClick={refresh} disabled={busy}><RefreshCw size={17} className={busy ? 'animate-spin' : ''} /> {busy ? 'Updating' : 'Refresh'}</button>
      </div>
    </header>
  );

  if (!data) return <>{header}{error ? <LoadError onRetry={refresh} /> : <PageSkeleton />}</>;

  const { totals } = data;
  const change = percentChange(totals.revenue, data.previousRevenue);

  return (
    <div aria-busy={busy}>
      {header}
      <Needs inventory={data.inventory} unsold={data.unsoldCount} period={period} />
      <div className="stack">
        <section className="sheet statement">
          <div className="sheet-head"><h2>Accounts for {period}</h2><PeriodPicker {...picker} /></div>
          <div className="statement-body">
            <dl className="lines">
              <div className="lead"><dt>Revenue</dt><dd>{money(totals.revenue)}<small className={change == null ? 'muted' : change >= 0 ? 'up' : 'down'}>{compare(change, before)}</small></dd></div>
              <div><dt>Profit</dt><dd className={totals.profit < 0 ? 'down' : ''}>{money(totals.profit)}</dd></div>
              <div><dt>Profit on each ₹100</dt><dd>₹{totals.revenue > 0 ? ((totals.profit / totals.revenue) * 100).toFixed(1) : 0}</dd></div>
              <div><dt>Sales</dt><dd>{count(totals.orders)}</dd></div>
              <div><dt>Average sale</dt><dd>{money(totals.orders ? totals.revenue / totals.orders : 0)}</dd></div>
              <div><dt>Customers</dt><dd>{count(totals.customers)}</dd></div>
              <div><dt>Stock at cost, now</dt><dd>{money(data.inventory.value)}</dd></div>
            </dl>
            <div><MonthChart rows={data.monthly} year={year} selected={month} onSelect={picker.onMonth} /></div>
          </div>
        </section>

        <div className="split">
          <Sheet title="Where the money came from" note={period}>
            <BarRows rows={topWithOthers(data.categoryRevenue, 6)} format={money} share />
          </Sheet>
          <Sheet title="Best sellers" note={`Units, ${period}`}>
            <BarRows rows={data.topProducts.slice(0, 7).map(p => ({ ...p, value: p.units }))} format={count} color="var(--bar-2)" />
          </Sheet>
        </div>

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
                    <td data-label="Paid by">{paymentLabel(s.paymentMethod)}</td>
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
  );
}
