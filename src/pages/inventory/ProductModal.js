import React, { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage } from 'api/axios';
import Modal from 'components/common/Modal';
import ProductThumb from 'components/common/ProductThumb';

const EMPTY = {
  name: '', category: '', subcategory: '', brand: '', supplier: '', sku: '', costPrice: '',
  sellingPrice: '', stockQuantity: 0, lowStockThreshold: 10, unit: 'pcs', expiryDate: '',
  description: '', imageUrl: ''
};

const unique = (rows, field) => [...new Set(rows.map(r => r[field]).filter(Boolean))].sort();

export default function ProductModal({ product, products, onClose, onSaved }) {
  const [form, setForm] = useState(() => Object.fromEntries(
    Object.entries(EMPTY).map(([key, value]) => [key, product?.[key] ?? value])
  ));
  const [saving, setSaving] = useState(false);
  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));
  const cost = Number(form.costPrice);
  const price = Number(form.sellingPrice);
  const lists = {
    category: unique(products, 'category'),
    subcategory: unique(products.filter(p => !form.category || p.category === form.category), 'subcategory'),
    brand: unique(products, 'brand'),
    supplier: unique(products, 'supplier')
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = { ...form, imageUrl: form.imageUrl.trim(), sku: form.sku.trim(), expiryDate: form.expiryDate || null };
      const { data } = product
        ? await api.put(`/products/${product.id}`, body)
        : await api.post('/products', body);
      toast.success(product ? 'Product updated' : 'Product added');
      onSaved(data);
    } catch (error) {
      toast.error(errorMessage(error, 'Could not save the product'));
      setSaving(false);
    }
  };

  const suggest = (field, label, required) => (
    <label>{label}
      <input list={`${field}-list`} required={required} value={form[field]} onChange={set(field)} placeholder="Choose or type" maxLength={100} />
      <datalist id={`${field}-list`}>{lists[field].map(v => <option key={v} value={v} />)}</datalist>
    </label>
  );

  return (
    <Modal title={product ? 'Edit product' : 'Add product'} onClose={onClose} width={720}>
      <form onSubmit={submit}>
        <div className="form-grid">
          <label className="full">Product name<input data-autofocus required value={form.name} onChange={set('name')} maxLength={200} /></label>
          {suggest('category', 'Category', true)}
          {suggest('subcategory', 'Subcategory')}
          {suggest('brand', 'Brand')}
          {suggest('supplier', 'Supplier')}
          <label>SKU<input required value={form.sku} onChange={set('sku')} maxLength={50} /></label>
          <label>Unit<input value={form.unit} onChange={set('unit')} placeholder="pcs, kg, pack" maxLength={20} /></label>
          <label>Cost price (₹)<input type="number" min="0.01" step="0.01" required value={form.costPrice} onChange={set('costPrice')} /></label>
          <label>Selling price (₹)<input type="number" min="0.01" step="0.01" required value={form.sellingPrice} onChange={set('sellingPrice')} /></label>
          <p className={`full hint ${cost > 0 && price > 0 && price < cost ? 'field-error' : ''}`}>
            {cost > 0 && price > 0
              ? price < cost
                ? `This price loses ₹${(cost - price).toFixed(2)} on each unit.`
                : `Profit per unit: ₹${(price - cost).toFixed(2)} (${(((price - cost) / price) * 100).toFixed(1)}% margin)`
              : 'Enter both prices to see the margin.'}
          </p>
          <label>Stock<input type="number" min="0" step="1" required value={form.stockQuantity} onChange={set('stockQuantity')} /></label>
          <label>Low stock level<input type="number" min="0" step="1" required value={form.lowStockThreshold} onChange={set('lowStockThreshold')} /></label>
          <label>Expiry date<input type="date" value={form.expiryDate} onChange={set('expiryDate')} /></label>
          <label>Photo link
            <span className="joined">
              <input type="url" pattern="https://.*" title="Start with https://" value={form.imageUrl} onChange={set('imageUrl')} placeholder="https://..." maxLength={500} />
              <ProductThumb product={{ category: form.category, imageUrl: /^https:\/\/\S+\.\S+/.test(form.imageUrl) ? form.imageUrl : '' }} />
            </span>
          </label>
          <label className="full">Description<input value={form.description} onChange={set('description')} maxLength={250} /></label>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : product ? 'Save changes' : 'Add product'}</button>
        </div>
      </form>
    </Modal>
  );
}
