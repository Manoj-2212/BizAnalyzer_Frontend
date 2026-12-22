import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, PackageOpen, PackagePlus, Pencil, Plus, RefreshCw, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage, fetchAllProducts } from 'api/axios';
import { useAuth } from 'context/AuthContext';
import { useApi } from 'hooks/useApi';
import Modal, { ConfirmModal } from 'components/common/Modal';
import ProductThumb from 'components/common/ProductThumb';
import { EmptyState, LoadError, Pager, TableSkeleton } from 'components/common/Status';
import { count, downloadCsv, isLowStock, money, moneyExact, STOCK_STATES, stockState } from 'utils/business';
import ProductModal from './ProductModal';

const PAGE_SIZE = 10;
const PRICES = {
  'under-500': ['Under ₹500', p => p < 500],
  '500-5000': ['₹500 to ₹5,000', p => p >= 500 && p <= 5000],
  'over-5000': ['Above ₹5,000', p => p > 5000]
};

function RestockModal({ product, onClose, onSaved }) {
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch(`/products/${product.id}/stock`, null, { params: { quantity: Number(amount) } });
      toast.success(`${product.name}: ${count(data.stockQuantity)} in stock`);
      onSaved(data);
    } catch (error) {
      toast.error(errorMessage(error, 'Could not update the stock'));
      setSaving(false);
    }
  };
  return (
    <Modal title="Add stock" onClose={onClose} width={420}>
      <form onSubmit={submit}>
        <p className="muted">{product.name} has {count(product.stockQuantity)} {product.unit || 'units'} now.</p>
        <div className="form-grid single">
          <label>Units received<input data-autofocus type="number" min="1" max="100000" step="1" required value={amount} onChange={e => setAmount(e.target.value)} /></label>
        </div>
        {Number(amount) > 0 && <p className="hint">New stock: {count(product.stockQuantity + Number(amount))}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Add stock'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Inventory() {
  const { isAdmin } = useAuth();
  const [params] = useSearchParams();
  const { data: products, error, busy, reload, setData } = useApi('/products', fetchAllProducts);
  const { data: units } = useApi('/products/units-sold');
  const [filters, setFilters] = useState(() => ({
    search: params.get('search') || '', category: '', brand: '', stock: params.get('stock') || '', price: '',
    sort: params.get('sort') || 'id-desc'
  }));
  const [page, setPage] = useState(0);
  const [more, setMore] = useState(false);
  const [editing, setEditing] = useState(null);
  const [restocking, setRestocking] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busyDelete, setBusyDelete] = useState(false);

  const change = (field) => (e) => {
    setFilters(f => ({ ...f, [field]: e.target.value }));
    setPage(0);
  };

  const all = useMemo(() => products || [], [products]);
  const options = (field) => [...new Set(all.map(p => p[field]).filter(Boolean))].sort();

  const rows = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const [field, direction] = filters.sort.split('-');
    const sign = direction === 'asc' ? 1 : -1;
    const value = (p) => (field === 'sold' ? units?.[p.id] || 0 : Number(p[field] || 0));
    return all
      .filter(p =>
        (!q || `${p.name} ${p.sku} ${p.brand} ${p.category}`.toLowerCase().includes(q)) &&
        (!filters.category || p.category === filters.category) &&
        (!filters.brand || p.brand === filters.brand) &&
        (!filters.stock || (filters.stock === 'needs' ? isLowStock(p) : stockState(p) === filters.stock)) &&
        (!filters.price || PRICES[filters.price][1](Number(p.sellingPrice))))
      .sort((a, b) => sign * (field === 'name'
        ? a.name.localeCompare(b.name)
        : value(a) - value(b)));
  }, [all, filters, units]);

  const replace = (saved) => setData(list => {
    const others = (list || []).filter(p => p.id !== saved.id);
    return [saved, ...others];
  });

  const remove = async () => {
    setBusyDelete(true);
    try {
      await api.delete(`/products/${deleting.id}`);
      toast.success('Product deleted');
      setData(list => list.filter(p => p.id !== deleting.id));
      setDeleting(null);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not delete the product'));
    }
    setBusyDelete(false);
  };

  const exportCsv = () => downloadCsv('BizAnalyzer_inventory.csv', [
    ['Name', 'SKU', 'Category', 'Subcategory', 'Brand', 'Supplier', 'Cost', 'Price', 'Stock', 'Low stock level', 'Status', 'Units sold'],
    ...rows.map(p => [p.name, p.sku, p.category, p.subcategory, p.brand, p.supplier, p.costPrice, p.sellingPrice,
      p.stockQuantity, p.lowStockThreshold, STOCK_STATES[stockState(p)].label, units?.[p.id] || 0])
  ]);

  const totalPages = Math.ceil(rows.length / PAGE_SIZE);
  const current = Math.min(page, Math.max(0, totalPages - 1));
  const levels = [
    ['', 'All', all.length],
    ['needs', 'Needs restocking', all.filter(isLowStock).length],
    ['out', 'Out of stock', all.filter(p => stockState(p) === 'out').length],
    ['overstock', 'Too much', all.filter(p => stockState(p) === 'overstock').length]
  ];
  const stockValue = all.reduce((sum, p) => sum + p.costPrice * p.stockQuantity, 0);

  return (
    <div>
      <div className="page-top">
        <div className="page-header"><h1>Stock</h1><p>{products ? `${count(all.length)} products, worth ${money(stockValue)} at cost` : 'Loading products...'}</p></div>
        <div className="page-actions">
          <button className="btn btn-outline" onClick={() => reload()} disabled={busy} aria-label="Refresh inventory"><RefreshCw size={17} className={busy ? 'animate-spin' : ''} /></button>
          <button className="btn btn-outline" onClick={exportCsv} disabled={!rows.length}><Download size={16} /> CSV</button>
          <button className="btn btn-primary" onClick={() => setEditing({})}><Plus size={17} /> Add product</button>
        </div>
      </div>

      <div className="card flush">
        <div className="tabs" role="group" aria-label="Stock level">
          {levels.map(([key, label, total]) => (
            <button key={label} aria-pressed={filters.stock === key} onClick={() => change('stock')({ target: { value: key } })}>
              {label}{products && <span>{count(total)}</span>}
            </button>
          ))}
        </div>
        <div className="filter-bar">
          <div className="filter-search"><Search size={18} />
            <input type="search" aria-label="Search products" placeholder="Search name, SKU, brand or category" value={filters.search} onChange={change('search')} />
          </div>
          <select aria-label="Category" value={filters.category} onChange={change('category')}>
            <option value="">All categories</option>{options('category').map(x => <option key={x}>{x}</option>)}
          </select>
          <select aria-label="Sort" value={filters.sort} onChange={change('sort')}>
            <option value="id-desc">Newest first</option><option value="name-asc">Name A to Z</option><option value="name-desc">Name Z to A</option>
            <option value="sellingPrice-asc">Lowest price</option><option value="sellingPrice-desc">Highest price</option>
            <option value="stockQuantity-asc">Lowest stock</option><option value="stockQuantity-desc">Highest stock</option>
            <option value="sold-desc">Most sold</option><option value="sold-asc">Least sold</option>
          </select>
          <button className="btn btn-outline" aria-expanded={more} onClick={() => setMore(!more)}><SlidersHorizontal size={16} /> Filters</button>
          {(more || filters.brand || filters.price) && (
            <>
              <select aria-label="Brand" value={filters.brand} onChange={change('brand')}>
                <option value="">All brands</option>{options('brand').map(x => <option key={x}>{x}</option>)}
              </select>
              <select aria-label="Price" value={filters.price} onChange={change('price')}>
                <option value="">All prices</option>{Object.entries(PRICES).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </>
          )}
        </div>

        {error && !products ? <LoadError onRetry={reload} /> : (
          <div className="table-container">
            <table className="stack-table">
              <thead><tr><th>Product</th><th>Category</th><th>SKU</th><th className="align-right">Price</th><th className="align-right">Sold</th><th>In stock</th><th className="align-right">Actions</th></tr></thead>
              <tbody>
                {!products ? <TableSkeleton rows={8} cols={7} /> : rows.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE).map(p => {
                  const state = STOCK_STATES[stockState(p)];
                  return (
                    <tr key={p.id}>
                      <td><div className="with-thumb"><ProductThumb product={p} /><div><b>{p.name}</b><small className="muted block">{p.brand}</small></div></div></td>
                      <td data-label="Category">{p.category || 'None'}</td>
                      <td data-label="SKU">{p.sku}</td>
                      <td className="align-right amount-cell" data-label="Price">{moneyExact(p.sellingPrice)}</td>
                      <td className="align-right" data-label="Sold">{units ? count(units[p.id]) : '…'}</td>
                      <td data-label="In stock"><span className="stock" style={{ '--stock': state.color }}><b>{count(p.stockQuantity)}</b> {p.unit}<small>{state.label}</small></span></td>
                      <td className="align-right">
                        <div className="row-actions">
                          <button className="icon-btn" title="Add stock" aria-label={`Add stock for ${p.name}`} onClick={() => setRestocking(p)}><PackagePlus size={17} /></button>
                          <button className="icon-btn" title="Edit" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)}><Pencil size={16} /></button>
                          {isAdmin && <button className="icon-btn danger" title="Delete" aria-label={`Delete ${p.name}`} onClick={() => setDeleting(p)}><Trash2 size={16} /></button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {products && !rows.length && <EmptyState icon={PackageOpen} title="No products found">Try a different search or filter.</EmptyState>}
          </div>
        )}
        {rows.length > 0 && <Pager page={current} totalPages={totalPages} total={rows.length} noun="products" onChange={setPage} />}
      </div>

      {editing && <ProductModal product={editing.id ? editing : null} products={all} onClose={() => setEditing(null)} onSaved={(p) => { replace(p); setEditing(null); }} />}
      {restocking && <RestockModal product={restocking} onClose={() => setRestocking(null)} onSaved={(p) => { replace(p); setRestocking(null); }} />}
      {deleting && <ConfirmModal title="Delete this product?" confirmLabel="Delete product" busy={busyDelete} onConfirm={remove} onClose={() => setDeleting(null)}
        message={`${deleting.name} will be removed from your inventory. Past sales keep their records.`} />}
    </div>
  );
}
