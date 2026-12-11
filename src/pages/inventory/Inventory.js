import React, { useEffect, useState } from 'react';
import { Search, Plus, RefreshCw, Edit, Trash2, X } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { TableSkeleton } from '../../components/common/Skeleton';
import { DEMO_PRODUCTS, DEMO_CATEGORIES, DEMO_SALES, isDemoMode } from '../../data/demoData';

export default function Inventory() {
  const [allProducts, setAllProducts] = useState([]); // Full set from backend
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [subcategoryFilter, setSubcategoryFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [priceFilter, setPriceFilter] = useState('');
  const [sortBy, setSortBy] = useState('id-desc');
  const demoMode = isDemoMode();
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [addingSubcategory, setAddingSubcategory] = useState(false);
  const [newSubcategory, setNewSubcategory] = useState('');
  
  // Pagination state (Frontend-side)
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 10;

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    subcategory: '',
    brand: '',
    supplier: '',
    expiryDate: '',
    sku: '',
    costPrice: '',
    sellingPrice: '',
    stockQuantity: 0,
    lowStockThreshold: 10,
    unit: 'pcs',
    description: ''
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    if (isDemoMode()) {
      setAllProducts(DEMO_PRODUCTS);
      setCategories(Object.keys(DEMO_CATEGORIES));
      setLoading(false);
      return;
    }
    try {
      // Fetch a large set to handle filtering on frontend
      const res = await api.get('/products?size=1000&sortBy=id&sortDir=desc');
      if (res.data && res.data.content) {
        setAllProducts(res.data.content);
      }
      
      const catRes = await api.get('/products/categories');
      setCategories(Array.isArray(catRes.data) ? catRes.data : []);
    } catch (err) {
      console.error('Fetch inventory error:', err);
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const reloadData = () => {
    fetchInitialData();
  };

  // 1. FILTER Logic (Frontend)
  const salesByProduct = (demoMode ? DEMO_SALES : []).reduce((acc, sale) => {
    (sale.items || []).forEach(item => { acc[item.productId] = (acc[item.productId] || 0) + Number(item.quantity || 0); });
    return acc;
  }, {});
  const subcategories = [...new Set(allProducts.filter(p => !formData.category || p.category === formData.category).map(p => p.subcategory).filter(Boolean))].sort();
  const brands = [...new Set(allProducts.map(p => p.brand).filter(Boolean))].sort();
  const suppliers = [...new Set(allProducts.map(p => p.supplier).filter(Boolean))].sort();
  const addCategory = () => { const value = newCategory.trim(); if (!value) return; setCategories(prev => [...new Set([...prev, value])].sort()); setFormData(prev => ({...prev, category:value, subcategory:''})); setNewCategory(''); setAddingCategory(false); };
  const addSubcategory = () => { const value = newSubcategory.trim(); if (!value) return; setFormData(prev => ({...prev, subcategory:value})); setNewSubcategory(''); setAddingSubcategory(false); };
  const filtered = allProducts.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = (p.name || '').toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q) || (p.brand || '').toLowerCase().includes(q);
    const matchCategory = categoryFilter ? p.category === categoryFilter : true;
    const matchSub = subcategoryFilter ? p.subcategory === subcategoryFilter : true;
    const matchBrand = brandFilter ? p.brand === brandFilter : true;
    const matchStock = stockFilter === 'critical' ? Number(p.stockQuantity) > 0 && Number(p.stockQuantity) <= Math.max(2, Math.floor(Number(p.lowStockThreshold || 10) * 0.25)) : stockFilter === 'low' ? Number(p.stockQuantity) <= Number(p.lowStockThreshold || 10) && Number(p.stockQuantity) > Math.max(2, Math.floor(Number(p.lowStockThreshold || 10) * 0.25)) : stockFilter === 'out' ? Number(p.stockQuantity) === 0 : stockFilter === 'healthy' ? Number(p.stockQuantity) > Number(p.lowStockThreshold || 10) && Number(p.stockQuantity) <= Number(p.lowStockThreshold || 10) * 5 : stockFilter === 'overstock' ? Number(p.stockQuantity) > Number(p.lowStockThreshold || 10) * 5 : true;
    const matchPrice = priceFilter === 'under500' ? Number(p.sellingPrice) < 500 : priceFilter === '500-5000' ? Number(p.sellingPrice) >= 500 && Number(p.sellingPrice) <= 5000 : priceFilter === 'over5000' ? Number(p.sellingPrice) > 5000 : true;
    return matchSearch && matchCategory && matchSub && matchBrand && matchStock && matchPrice;
  });

  // Sorting is computed from the same sales dataset in demo mode.
  const sorted = [...filtered].sort((a, b) => {
    const [field, dir] = sortBy.split('-');
    const values = { sales: salesByProduct };
    const valA = field === 'sales' ? (values.sales[a.id] || 0) : field === 'name' ? String(a.name || '').toLowerCase() : Number(a[field] || 0);
    const valB = field === 'sales' ? (values.sales[b.id] || 0) : field === 'name' ? String(b.name || '').toLowerCase() : Number(b[field] || 0);
    if (valA < valB) return dir === 'asc' ? -1 : 1;
    if (valA > valB) return dir === 'asc' ? 1 : -1;
    return 0;
  });

  // 3. PAGINATION Logic (Frontend)
  const totalPages = Math.ceil(sorted.length / pageSize);
  const paginatedProducts = sorted.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

  const lowStockCount = allProducts.filter(p => p.stockQuantity <= p.lowStockThreshold).length;
  const totalStockValue = allProducts.reduce((acc, p) => acc + (p.costPrice * p.stockQuantity), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, formData);
        toast.success('Product updated successfully');
      } else {
        await api.post('/products', formData);
        toast.success('Product added to inventory');
      }
      setShowModal(false);
      resetForm();
      reloadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving product');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product removed');
      reloadData();
    } catch (err) {
      toast.error('Failed to delete product');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: categories[0] || '',
      subcategory: '', brand: '', supplier: '', expiryDate: '',
      sku: '',
      costPrice: '',
      sellingPrice: '',
      stockQuantity: 0,
      lowStockThreshold: 10,
      unit: 'pcs',
      description: ''
    });
    setEditingProduct(null);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      category: product.category || '',
      subcategory: product.subcategory || '', brand: product.brand || '', supplier: product.supplier || '', expiryDate: product.expiryDate || '',
      sku: product.sku || '',
      costPrice: product.costPrice || '',
      sellingPrice: product.sellingPrice || '',
      stockQuantity: product.stockQuantity || 0,
      lowStockThreshold: product.lowStockThreshold || 10,
      unit: product.unit || 'pcs',
      description: product.description || ''
    });
    setShowModal(true);
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'Space Grotesk' }}>Inventory Control</h1>
          <p style={{ color: 'var(--text-muted)' }}>Real-time warehouse and stock management</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={reloadData} className="btn btn-outline" style={{ padding: 10 }}>
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
          {!demoMode && <button className="btn btn-primary" style={{ gap: 8 }} onClick={() => { resetForm(); setShowModal(true); }}>
            <Plus size={18} /> Add New Item
          </button>}
        </div>
      </div>

      {demoMode && <div className="demo-notice">Demo catalog · 120 sample products across 5 departments. Demo records are isolated and cannot modify your database.</div>}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 8 }}>Unique Items</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{allProducts.length}</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 8 }}>Low Stock Alert</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#f59e0b' }}>{lowStockCount}</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 8 }}>Active Categories</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{categories.length}</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 8 }}>Total Inventory Value</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#10b981' }}>₹{totalStockValue.toLocaleString()}</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24, padding: '16px 20px', display: 'flex', gap: 16 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            className="form-control" style={{ paddingLeft: 40, width: '100%' }} placeholder="Search product name or SKU..."
            value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(0); }}
          />
        </div>
        
        <select 
          className="form-control" style={{ width: 180 }}
          value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setCurrentPage(0); }}
        >
          <option value="">All Categories</option>
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>

        <select className="form-control" style={{ width: 180 }} value={subcategoryFilter} onChange={e => { setSubcategoryFilter(e.target.value); setCurrentPage(0); }}>
          <option value="">All Subcategories</option>{subcategories.map(x => <option key={x} value={x}>{x}</option>)}
        </select>
        <select className="form-control" style={{ width: 150 }} value={brandFilter} onChange={e => { setBrandFilter(e.target.value); setCurrentPage(0); }}>
          <option value="">All Brands</option>{[...new Set(allProducts.map(p=>p.brand).filter(Boolean))].sort().map(x=><option key={x} value={x}>{x}</option>)}
        </select>
        <select className="form-control" style={{ width: 145 }} value={stockFilter} onChange={e => { setStockFilter(e.target.value); setCurrentPage(0); }}>
          <option value="">All Stock States</option><option value="out">Out of stock</option><option value="critical">Critical stock</option><option value="low">Low stock</option><option value="healthy">Healthy stock</option><option value="overstock">Overstocked</option>
        </select>
        <select className="form-control" style={{ width: 145 }} value={priceFilter} onChange={e => { setPriceFilter(e.target.value); setCurrentPage(0); }}>
          <option value="">All Prices</option><option value="under500">Under ₹500</option><option value="500-5000">₹500–₹5,000</option><option value="over5000">Above ₹5,000</option>
        </select>
        <select className="form-control" style={{ width: 180 }} value={sortBy} onChange={e => { setSortBy(e.target.value); setCurrentPage(0); }}>
          <option value="id-desc">Recently Added</option><option value="name-asc">Name A–Z</option><option value="name-desc">Name Z–A</option><option value="sellingPrice-asc">Price: Low to High</option><option value="sellingPrice-desc">Price: High to Low</option><option value="stockQuantity-asc">Stock: Low to High</option><option value="stockQuantity-desc">Stock: High to Low</option><option value="sales-asc">Sales: Low to High</option><option value="sales-desc">Sales: High to Low</option>
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ paddingLeft: 24 }}>Product</th>
                <th>Category</th>
                <th>SKU / Brand</th>
                <th>Selling Price</th>
                <th>Units Sold</th>
                <th>Stock Level</th>
                <th style={{ textAlign: 'right', paddingRight: 24 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <TableSkeleton rows={5} cols={7} /> : (
                paginatedProducts.map(p => (
                  <tr key={p.id}>
                    <td style={{ paddingLeft: 24 }}>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ID: #{p.id}</div>
                    </td>
                    <td><span className="badge badge-info">{p.category}</span></td>
                    <td><code>{p.sku}</code><div style={{fontSize:11,color:'var(--text-muted)',marginTop:3}}>{p.brand || '—'}</div></td>
                    <td style={{ fontWeight: 600 }}>₹{Number(p.sellingPrice).toLocaleString('en-IN')}</td>
                    <td style={{fontWeight:700,color:'var(--accent-cyan)'}}>{salesByProduct[p.id] || 0}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                         <div style={{ 
                           width: 8, height: 8, borderRadius: '50%', 
                           background: Number(p.stockQuantity) === 0 ? '#ef4444' : Number(p.stockQuantity) <= Math.max(2, Math.floor(Number(p.lowStockThreshold || 10)*0.25)) ? '#fb7185' : Number(p.stockQuantity) <= Number(p.lowStockThreshold || 10) ? '#f59e0b' : Number(p.stockQuantity) > Number(p.lowStockThreshold || 10)*5 ? '#8b7cff' : '#10b981' 
                         }} />
                         <span style={{ fontWeight: 700, color: p.stockQuantity <= p.lowStockThreshold ? 'var(--danger)' : 'inherit' }}>
                           {p.stockQuantity} {p.unit} · {Number(p.stockQuantity) === 0 ? 'Out of stock' : Number(p.stockQuantity) <= Math.max(2, Math.floor(Number(p.lowStockThreshold || 10)*0.25)) ? 'Critical' : Number(p.stockQuantity) <= Number(p.lowStockThreshold || 10) ? 'Low' : Number(p.stockQuantity) > Number(p.lowStockThreshold || 10)*5 ? 'Overstock' : 'Healthy'}
                         </span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', paddingRight: 24 }}>
                      <button className="btn btn-outline" style={{ padding: 8, marginRight: 8 }} onClick={() => demoMode ? toast('Switch to Live Data to edit real inventory.') : openEditModal(p)}><Edit size={14} /></button>
                      <button className="btn btn-outline" style={{ padding: 8, color: 'var(--danger)' }} onClick={() => demoMode ? toast('Demo records are read-only.') : handleDelete(p.id)}><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {!loading && paginatedProducts.length === 0 && (
            <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
              No products match your criteria.
            </div>
          )}
        </div>
        
        {!loading && totalPages > 1 && (
          <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Showing {paginatedProducts.length} of {sorted.length} results
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-outline" disabled={currentPage === 0} onClick={() => setCurrentPage(p => p - 1)}>Prev</button>
              <div style={{ alignSelf: 'center', fontWeight: 'bold' }}>{currentPage + 1} / {totalPages}</div>
              <button className="btn btn-outline" disabled={currentPage >= totalPages - 1} onClick={() => setCurrentPage(p => p + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, backdropFilter: 'blur(10px)'
        }}>
          <div className="card scale-in" style={{ width: '90%', maxWidth: 640, padding: 32, position: 'relative' }}>
            <button onClick={() => setShowModal(false)} style={{ position: 'absolute', right: 24, top: 24, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={24} /></button>
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 28 }}>{editingProduct ? 'Edit Product' : 'Add New Item'}</h2>
            
            <form onSubmit={handleSubmit} className="grid-2" style={{ gap: 20 }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Product Name</label>
                <input className="form-control" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="form-label">Category</label>
                {!addingCategory ? <div style={{display:'flex',gap:8}}><select className="form-control" required value={formData.category} onChange={e => setFormData({...formData, category:e.target.value, subcategory:''})}><option value="">Select a category</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select><button type="button" className="btn btn-outline" title="Add category" onClick={()=>setAddingCategory(true)}><Plus size={16}/></button></div> : <div style={{display:'flex',gap:8}}><input autoFocus className="form-control" placeholder="New category name" value={newCategory} onChange={e=>setNewCategory(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addCategory();}}}/><button type="button" className="btn btn-primary" onClick={addCategory}>Add</button><button type="button" className="btn btn-outline" onClick={()=>setAddingCategory(false)}>Cancel</button></div>}
              </div>
              <div>
                <label className="form-label">Subcategory / Genre</label>
                {!addingSubcategory ? <div style={{display:'flex',gap:8}}><select className="form-control" value={formData.subcategory} onChange={e=>setFormData({...formData,subcategory:e.target.value})}><option value="">Select subcategory</option>{subcategories.map(c=><option key={c} value={c}>{c}</option>)}</select><button type="button" className="btn btn-outline" title="Add subcategory" onClick={()=>setAddingSubcategory(true)}><Plus size={16}/></button></div> : <div style={{display:'flex',gap:8}}><input autoFocus className="form-control" placeholder="New subcategory" value={newSubcategory} onChange={e=>setNewSubcategory(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addSubcategory();}}}/><button type="button" className="btn btn-primary" onClick={addSubcategory}>Add</button><button type="button" className="btn btn-outline" onClick={()=>setAddingSubcategory(false)}>Cancel</button></div>}
              </div>
              <div>
                <label className="form-label">Brand</label>
                <input className="form-control" list="brand-options" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} placeholder="Choose or type a brand" /><datalist id="brand-options">{brands.map(v=><option key={v} value={v}/>)}</datalist>
              </div>
              <div>
                <label className="form-label">Supplier</label>
                <input className="form-control" list="supplier-options" value={formData.supplier} onChange={e => setFormData({...formData, supplier: e.target.value})} placeholder="Choose or type a supplier" /><datalist id="supplier-options">{suppliers.map(v=><option key={v} value={v}/>)}</datalist>
              </div>
              <div>
                <label className="form-label">Expiry date (if applicable)</label>
                <input type="date" className="form-control" value={formData.expiryDate} onChange={e => setFormData({...formData, expiryDate: e.target.value})} />
              </div>
              <div>
                <label className="form-label">SKU</label>
                <input className="form-control" required value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} />
              </div>
              <div>
                <label className="form-label">Cost Price (₹)</label>
                <input type="number" step="0.01" className="form-control" required value={formData.costPrice} onChange={e => setFormData({...formData, costPrice: e.target.value})} />
              </div>
              <div>
                <label className="form-label">Selling Price (₹)</label>
                <input type="number" step="0.01" className="form-control" required value={formData.sellingPrice} onChange={e => setFormData({...formData, sellingPrice: e.target.value})} />
              </div>
              <div>
                <label className="form-label">Available Stock</label>
                <input type="number" className="form-control" required value={formData.stockQuantity} onChange={e => setFormData({...formData, stockQuantity: e.target.value})} />
              </div>
              <div>
                <label className="form-label">Low Stock Threshold</label>
                <input type="number" className="form-control" required value={formData.lowStockThreshold} onChange={e => setFormData({...formData, lowStockThreshold: e.target.value})} />
              </div>
              <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '12px 32px' }}>{editingProduct ? 'Update Product' : 'Register Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}