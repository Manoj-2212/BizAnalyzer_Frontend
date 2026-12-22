import React, { useState } from 'react';
import { Minus, Plus, Search, ShoppingCart, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage, fetchAllProducts } from 'api/axios';
import Modal from 'components/common/Modal';
import ProductThumb from 'components/common/ProductThumb';
import { useApi } from 'hooks/useApi';
import { moneyExact, PAYMENTS, saleTotals } from 'utils/business';

const GST_RATES = [0, 5, 12, 18, 28, 40];

const EMPTY = {
  customerName: '', customerPhone: '', customerEmail: '', notes: '',
  paymentMethod: 'CASH', discountType: 'percent', discount: '', taxPercent: 18, items: []
};

export default function NewSaleModal({ onClose, onCreated }) {
  const { data: products, busy: loadingProducts, error: productsError } = useApi('/products', fetchAllProducts);
  const [sale, setSale] = useState(EMPTY);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const totals = saleTotals(sale);
  const set = (field) => (e) => setSale(s => ({ ...s, [field]: e.target.value }));

  const query = search.trim().toLowerCase();
  const matches = query && products
    ? products.filter(p => `${p.name} ${p.sku} ${p.brand}`.toLowerCase().includes(query)).slice(0, 6)
    : [];

  const setQuantity = (id, quantity) => setSale(s => ({
    ...s, items: s.items.map(i => (i.id === id ? { ...i, quantity } : i))
  }));

  const add = (product) => {
    const existing = sale.items.find(i => i.id === product.id);
    if (existing) setQuantity(product.id, Math.min(Number(existing.quantity) + 1, product.stockQuantity));
    else setSale(s => ({ ...s, items: [...s.items, { ...product, price: product.sellingPrice, quantity: 1 }] }));
    setSearch('');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!sale.items.length) { toast.error('Add at least one product'); return; }
    const wrong = sale.items.find(i =>
      !Number.isInteger(Number(i.quantity)) || i.quantity < 1 || i.quantity > i.stockQuantity);
    if (wrong) { toast.error(`${wrong.name}: enter 1 to ${wrong.stockQuantity}`); return; }

    setSaving(true);
    try {
      const { data } = await api.post('/sales', {
        customerName: sale.customerName.trim(),
        customerPhone: sale.customerPhone.trim(),
        customerEmail: sale.customerEmail.trim(),
        notes: sale.notes.trim(),
        paymentMethod: sale.paymentMethod,
        taxPercent: Number(sale.taxPercent),
        discountPercent: sale.discountType === 'percent' ? Number(sale.discount || 0) : 0,
        discountAmount: sale.discountType === 'amount' ? Number(sale.discount || 0) : 0,
        items: sale.items.map(i => ({ productId: i.id, quantity: Number(i.quantity) }))
      });
      toast.success('Sale completed');
      onCreated(data);
    } catch (error) {
      toast.error(errorMessage(error, 'Could not save the sale'));
      setSaving(false);
    }
  };

  return (
    <Modal title="New sale" onClose={onClose} width={820}>
      <form onSubmit={submit}>
        <div className="picker">
          <Search size={18} />
          <input data-autofocus aria-label="Find a product" value={search} onChange={e => setSearch(e.target.value)}
            placeholder={loadingProducts && !products ? 'Loading products...' : 'Type a product name, SKU or brand'}
            onKeyDown={e => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              const first = matches.find(p => p.stockQuantity > 0);
              if (first) add(first);
            }} />
          {query && products && (
            <ul>
              {matches.map(p => (
                <li key={p.id}>
                  <button type="button" disabled={p.stockQuantity < 1} onClick={() => add(p)}>
                    <ProductThumb product={p} size={34} />
                    <span><b>{p.name}</b><small>{p.stockQuantity > 0 ? `${p.stockQuantity} in stock` : 'Out of stock'}</small></span>
                    <strong>{moneyExact(p.sellingPrice)}</strong>
                  </button>
                </li>
              ))}
              {!matches.length && <li className="muted">No product matches "{search}".</li>}
            </ul>
          )}
        </div>
        {productsError && !products && <p className="field-error">Products could not be loaded. Close this window and try again.</p>}

        {sale.items.length ? (
          <div className="table-container cart">
            <table>
              <thead><tr><th>Product</th><th>Quantity</th><th className="align-right">Total</th><th aria-label="Remove" /></tr></thead>
              <tbody>
                {sale.items.map(i => (
                  <tr key={i.id}>
                    <td><b>{i.name}</b><small className="muted block">{moneyExact(i.price)} each</small></td>
                    <td>
                      <div className="stepper">
                        <button type="button" aria-label="Less" disabled={i.quantity <= 1} onClick={() => setQuantity(i.id, Number(i.quantity) - 1)}><Minus size={14} /></button>
                        <input type="number" min="1" max={i.stockQuantity} aria-label={`Quantity of ${i.name}`} value={i.quantity}
                          onChange={e => setQuantity(i.id, e.target.value)} />
                        <button type="button" aria-label="More" disabled={i.quantity >= i.stockQuantity} onClick={() => setQuantity(i.id, Number(i.quantity) + 1)}><Plus size={14} /></button>
                      </div>
                    </td>
                    <td className="align-right amount-cell">{moneyExact(i.price * i.quantity)}</td>
                    <td className="align-right">
                      <button type="button" className="icon-btn danger" aria-label={`Remove ${i.name}`}
                        onClick={() => setSale(s => ({ ...s, items: s.items.filter(x => x.id !== i.id) }))}><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="cart-empty"><ShoppingCart size={26} /> Search above to add the first product.</div>
        )}

        <div className="form-grid">
          <label>Customer name<input value={sale.customerName} onChange={set('customerName')} placeholder="Walk-in customer" maxLength={100} /></label>
          <label>Phone<input type="tel" value={sale.customerPhone} onChange={set('customerPhone')} maxLength={20} /></label>
          <label>Email<input type="email" value={sale.customerEmail} onChange={set('customerEmail')} maxLength={100} /></label>
          <label>Paid by
            <select value={sale.paymentMethod} onChange={set('paymentMethod')}>
              {Object.entries(PAYMENTS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <label>Discount
            <span className="joined">
              <input type="number" min="0" step="0.01" value={sale.discount} onChange={set('discount')} placeholder="0"
                max={sale.discountType === 'percent' ? 100 : totals.subtotal} />
              <select aria-label="Discount type" value={sale.discountType} onChange={set('discountType')}>
                <option value="percent">%</option><option value="amount">₹</option>
              </select>
            </span>
          </label>
          <label>GST
            <select value={sale.taxPercent} onChange={set('taxPercent')}>
              {GST_RATES.map(r => <option key={r} value={r}>{r}%</option>)}
            </select>
          </label>
          <label className="full">Note<input value={sale.notes} onChange={set('notes')} placeholder="Optional" maxLength={250} /></label>
        </div>

        <dl className="bill">
          <div><dt>Subtotal</dt><dd>{moneyExact(totals.subtotal)}</dd></div>
          {totals.discountAmount > 0 && <div><dt>Discount</dt><dd className="loss-cell">-{moneyExact(totals.discountAmount)}</dd></div>}
          {totals.taxAmount > 0 && <div><dt>GST ({sale.taxPercent}%)</dt><dd>{moneyExact(totals.taxAmount)}</dd></div>}
          <div className="grand"><dt>Total</dt><dd>{moneyExact(totals.total)}</dd></div>
        </dl>

        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving || !sale.items.length}>
            {saving ? 'Saving...' : sale.items.length ? `Complete sale, ${moneyExact(totals.total)}` : 'Complete sale'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
