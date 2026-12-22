import React from 'react';
import { Link } from 'react-router-dom';
import { Download, RefreshCw } from 'lucide-react';
import { useAnalytics } from 'hooks/useAnalytics';
import { BarRows, Donut, MonthChart, PeriodPicker, Sheet } from 'components/common/Charts';
import { LoadError, PageSkeleton } from 'components/common/Status';
import {
  count, downloadCsv, formatPercent, money, moneyShort, MONTHS, paymentLabel, percentChange, topWithOthers
} from 'utils/business';

const margin = (profit, revenue) => (revenue > 0 ? `${((profit / revenue) * 100).toFixed(1)}%` : '');

const NameList = ({ rows, empty }) => (rows.length
  ? <ol className="rows plain">{rows.map(r => <li key={r.id}><div><span>{r.name}{r.detail && <small>{r.detail}</small>}</span><strong>{r.value}</strong></div></li>)}</ol>
  : <p className="muted">{empty}</p>);

export default function Reports() {
  const { data, error, busy, year, month, refresh, picker } = useAnalytics();
  const period = month ? `${MONTHS[month - 1]} ${year}` : String(year);

  const exportReport = () => downloadCsv(`BizAnalyzer_report_${period.replace(' ', '_')}.csv`, [
    ['Period', period], ['Revenue', data.totals.revenue], ['Profit', data.totals.profit],
    ['Sales', data.totals.orders], ['Units sold', data.totals.units], [],
    [`Month (${year})`, 'Revenue', 'Profit', 'Sales'],
    ...data.monthly.map(m => [MONTHS[m.month - 1], m.revenue, m.profit, m.orders]), [],
    ['Category', 'Revenue'], ...data.categoryRevenue.map(c => [c.name, c.value]), [],
    ['Payment method', 'Revenue'], ...data.paymentRevenue.map(p => [paymentLabel(p.name), p.value])
  ]);

  const header = (
    <div className="page-top">
      <div className="page-header"><h1>Reports</h1></div>
      <div className="page-actions">
        <PeriodPicker {...picker} />
        <button className="btn btn-outline" onClick={refresh} disabled={busy} aria-label="Refresh reports"><RefreshCw size={17} className={busy ? 'animate-spin' : ''} /></button>
        <button className="btn btn-outline" onClick={exportReport} disabled={!data}><Download size={17} /> Download CSV</button>
      </div>
    </div>
  );
  if (!data) return <>{header}{error ? <LoadError onRetry={refresh} /> : <PageSkeleton />}</>;

  const growth = percentChange(data.yearRevenue, data.previousYearRevenue);
  const yearProfit = data.monthly.reduce((sum, m) => sum + Number(m.profit), 0);
  const yearOrders = data.monthly.reduce((sum, m) => sum + m.orders, 0);

  return (
    <div aria-busy={busy}>
      {header}
      <div className="stack">
        <section className="sheet statement">
          <div className="sheet-head"><h2>{year}, month by month</h2>
            <p>{growth == null ? `No sales in ${year - 1} to compare with` : `Revenue ${formatPercent(growth)} against ${money(data.previousYearRevenue)} in ${year - 1}`}</p>
          </div>
          <MonthChart rows={data.monthly} year={year} selected={month} onSelect={picker.onMonth} />
          <div className="table-container">
            <table>
              <thead><tr><th>Month</th><th className="align-right">Revenue</th><th className="align-right">Profit</th><th className="align-right">Margin</th><th className="align-right">Sales</th></tr></thead>
              <tbody>
                {data.monthly.filter(m => m.orders > 0).map(m => (
                  <tr key={m.month}>
                    <td>{MONTHS[m.month - 1]}</td><td className="align-right amount-cell">{money(m.revenue)}</td>
                    <td className={`align-right ${m.profit < 0 ? 'loss-cell' : ''}`}>{money(m.profit)}</td>
                    <td className="align-right">{margin(m.profit, m.revenue)}</td><td className="align-right">{count(m.orders)}</td>
                  </tr>
                ))}
                {!yearOrders && <tr><td colSpan={5} className="muted table-empty">No sales in {year}.</td></tr>}
              </tbody>
              {yearOrders > 0 && <tfoot><tr><td>Total</td><td className="align-right">{money(data.yearRevenue)}</td><td className="align-right">{money(yearProfit)}</td><td className="align-right">{margin(yearProfit, data.yearRevenue)}</td><td className="align-right">{count(yearOrders)}</td></tr></tfoot>}
            </table>
          </div>
        </section>

        <div className="thirds">
          <Sheet title="Revenue by category" note={period}><BarRows rows={topWithOthers(data.categoryRevenue, 8)} format={money} share /></Sheet>
          <Sheet title="How customers paid" note={period}><Donut rows={data.paymentRevenue.map(p => ({ ...p, name: paymentLabel(p.name) }))} total={moneyShort(data.totals.revenue)} label="received" format={money} /></Sheet>
          <Sheet title="Units in stock" note="Now"><BarRows rows={topWithOthers(data.stockByCategory, 8)} format={count} color="var(--lamp)" /></Sheet>
        </div>
        <div className="thirds">
          <Sheet title="Sold the most" note={`Units, ${period}`}><NameList empty="No sales in this period." rows={data.topProducts.map(p => ({ ...p, value: count(p.units) }))} /></Sheet>
          <Sheet title="Sold the least" note={`Units, ${period}`}><NameList empty="No sales in this period." rows={data.slowMovers.map(p => ({ ...p, value: count(p.units) }))} /></Sheet>
          <Sheet title="Did not sell" action={data.unsoldCount > 0 && <Link className="text-link" to="/inventory?sort=sold-asc">All {count(data.unsoldCount)}</Link>}>
            <NameList empty="Every product sold in this period." rows={data.unsoldProducts.map(p => ({ ...p, detail: p.category, value: `${count(p.stock)} in stock` }))} />
          </Sheet>
        </div>
      </div>
    </div>
  );
}
