import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Eye, Plus, Receipt, RefreshCw, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage, fetchAll } from 'api/axios';
import { useAuth } from 'context/AuthContext';
import { useApi } from 'hooks/useApi';
import { useDebounced } from 'hooks/useDebounced';
import { ConfirmModal } from 'components/common/Modal';
import { EmptyState, LoadError, Pager, TableSkeleton } from 'components/common/Status';
import { downloadCsv, moneyExact, paymentLabel, PAYMENTS, shortDate } from 'utils/business';
import InvoiceModal from './InvoiceModal';
import NewSaleModal from './NewSaleModal';

const PAGE_SIZE = 10;
const EMPTY = { search: '', year: '', payment: '', sort: 'date-desc' };

export default function Sales() {
  const { isAdmin } = useAuth();
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState(EMPTY);
  const [page, setPage] = useState(0);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [restoreStock, setRestoreStock] = useState(true);
  const [busyDelete, setBusyDelete] = useState(false);
  const [exporting, setExporting] = useState('');
  const creating = params.get('new') === '1';
  const setCreating = (open) => setParams(open ? { new: '1' } : {}, { replace: true });

  const change = (field) => (e) => {
    setFilters(f => ({ ...f, [field]: e.target.value }));
    setPage(0);
  };

  const search = useDebounced(filters.search.trim());
  const [sortBy, sortDir] = filters.sort.split('-');
  const query = {
    sortBy, sortDir,
    ...(search && { search }), ...(filters.year && { year: filters.year }), ...(filters.payment && { payment: filters.payment })
  };
  const { data, error, busy, reload } = useApi(
    `/sales?${new URLSearchParams({ ...query, page, size: PAGE_SIZE })}`
  );
  const { data: analytics } = useApi(`/analytics?year=${new Date().getFullYear()}`);
  const rows = data?.content || [];
  const filtered = search || filters.year || filters.payment;

  const exportAs = async (type) => {
    setExporting(type);
    try {
      const all = await fetchAll('/sales', query);
      if (type === 'pdf') {
        const { downloadSalesReport } = await import('utils/pdf');
        await downloadSalesReport(all, `${all.length} sales${filtered ? ', filtered' : ''}. Created ${shortDate(new Date())}`);
      } else {
        downloadCsv('BizAnalyzer_sales.csv', [
          ['Invoice', 'Customer', 'Phone', 'Date', 'Payment', 'Subtotal', 'Discount', 'GST', 'Total', 'Profit'],
          ...all.map(s => [s.invoiceNumber, s.customerName || 'Walk-in', s.customerPhone, shortDate(s.saleDate),
            paymentLabel(s.paymentMethod), s.subtotal, s.discountAmount, s.taxAmount, s.totalAmount, s.profit])
        ]);
      }
    } catch {
      toast.error('Could not export the sales');
    }
    setExporting('');
  };

  const remove = async () => {
    setBusyDelete(true);
    try {
      await api.delete(`/sales/${deleting.id}`, { params: { restoreStock } });
      toast.success('Sale deleted');
      setDeleting(null);
      if (rows.length === 1 && page > 0) setPage(page - 1);
      else reload();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not delete the sale'));
    }
    setBusyDelete(false);
  };

  return (
    <div className="fade-in">
      <div className="page-top">
        <div className="page-header"><h1>Sales & Billing</h1><p>Create bills, find invoices and export records</p></div>
        <div className="page-actions">
          <button className="btn btn-outline" onClick={() => exportAs('csv')} disabled={!!exporting}><Download size={16} /> {exporting === 'csv' ? 'Exporting...' : 'CSV'}</button>
          <button className="btn btn-outline" onClick={() => exportAs('pdf')} disabled={!!exporting}><Download size={16} /> {exporting === 'pdf' ? 'Exporting...' : 'PDF'}</button>
          <button className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={17} /> New sale</button>
        </div>
      </div>

      <div className="card flush">
        <div className="filter-bar">
          <div className="filter-search">
            <Search size={18} />
            <input type="search" aria-label="Search sales" placeholder="Search invoice, customer or phone" value={filters.search} onChange={change('search')} />
          </div>
          <select aria-label="Year" value={filters.year} onChange={change('year')}>
            <option value="">All years</option>
            {(analytics?.years || []).map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <select aria-label="Payment" value={filters.payment} onChange={change('payment')}>
            <option value="">All payments</option>
            {Object.entries(PAYMENTS).map(([key, p]) => <option key={key} value={key}>{p.label}</option>)}
          </select>
          <select aria-label="Sort" value={filters.sort} onChange={change('sort')}>
            <option value="date-desc">Newest first</option><option value="date-asc">Oldest first</option>
            <option value="amount-desc">Highest amount</option><option value="amount-asc">Lowest amount</option>
            <option value="profit-desc">Highest profit</option><option value="profit-asc">Lowest profit</option>
            <option value="customer-asc">Customer A to Z</option><option value="customer-desc">Customer Z to A</option>
          </select>
          <button className="btn btn-outline" onClick={() => reload()} disabled={busy} aria-label="Refresh sales">
            <RefreshCw size={17} className={busy ? 'animate-spin' : ''} />
          </button>
        </div>

        {error && !data ? <LoadError onRetry={reload} /> : (
          <div className={`table-container ${busy && data ? 'dimmed' : ''}`}>
            <table className="stack-table">
              <thead>
                <tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Payment</th>
                  <th className="align-right">Total</th><th className="align-right">Profit</th><th className="align-right">Actions</th></tr>
              </thead>
              <tbody>
                {!data ? <TableSkeleton rows={8} cols={7} /> : rows.map(s => (
                  <tr key={s.id}>
                    <td className="invoice-code">{s.invoiceNumber}</td>
                    <td><b>{s.customerName || 'Walk-in'}</b><small className="muted block">{s.customerPhone}</small></td>
                    <td className="nowrap" data-label="Date">{shortDate(s.saleDate)}</td>
                    <td data-label="Payment"><span className="payment-pill" style={{ color: PAYMENTS[s.paymentMethod]?.color, background: `${PAYMENTS[s.paymentMethod]?.color || '#94a3b8'}1f` }}>{paymentLabel(s.paymentMethod)}</span></td>
                    <td className="align-right amount-cell" data-label="Total">{moneyExact(s.totalAmount)}</td>
                    <td className={`align-right ${s.profit < 0 ? 'loss-cell' : 'profit-cell'}`} data-label="Profit">{moneyExact(s.profit)}</td>
                    <td className="align-right">
                      <div className="row-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => setViewing(s)}><Eye size={14} /> View</button>
                        {isAdmin && <button className="icon-btn danger" aria-label={`Delete ${s.invoiceNumber}`} onClick={() => { setRestoreStock(true); setDeleting(s); }}><Trash2 size={16} /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data && !rows.length && (
              <EmptyState icon={Receipt} title={filtered ? 'No matching sales' : 'No sales yet'}>
                {filtered ? 'Try a different search or filter.' : 'Create your first sale to see it here.'}
              </EmptyState>
            )}
          </div>
        )}
        {data && rows.length > 0 && <Pager page={page} totalPages={data.totalPages} total={data.totalElements} noun="sales" onChange={setPage} />}
      </div>

      {creating && <NewSaleModal onClose={() => setCreating(false)} onCreated={(sale) => { setCreating(false); setViewing(sale); reload(); }} />}
      {viewing && <InvoiceModal sale={viewing} onClose={() => setViewing(null)} />}
      {deleting && (
        <ConfirmModal title="Delete this sale?" confirmLabel="Delete sale" busy={busyDelete}
          message={`${deleting.invoiceNumber} for ${moneyExact(deleting.totalAmount)} will be removed from your records and reports.`}
          onConfirm={remove} onClose={() => setDeleting(null)}>
          <label className="check"><input type="checkbox" checked={restoreStock} onChange={e => setRestoreStock(e.target.checked)} /> Return the items to stock</label>
        </ConfirmModal>
      )}
    </div>
  );
}
