import React, { useEffect, useState } from 'react';
import { 
  Search, 
  Plus, 
  Download, 
  RefreshCw,
  Eye,
  X,
  Trash2,
  AlertCircle,
  Package,
  User,
  Phone,
  Mail,
  CreditCard,
  Calendar,
  FileText,
  CheckCircle,
  Tag
} from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { TableSkeleton } from '../../components/common/Skeleton';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DEMO_PRODUCTS, DEMO_SALES, isDemoMode } from '../../data/demoData';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [saleToDelete, setSaleToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // New Sale Form State
  const [newSale, setNewSale] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    paymentMethod: 'CASH',
    discountPercent: 0,
    discountAmount: 0,
    discountType: 'percent',
    taxPercent: 18,
    notes: '',
    items: []
  });

  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const demoMode = isDemoMode();
  const [yearFilter, setYearFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const pageSize = 10;

  useEffect(() => {
    fetchSales();
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, yearFilter, paymentFilter]);

  const fetchSales = async () => {
    setLoading(true);
    if (isDemoMode()) { let all=DEMO_SALES.filter(s => (yearFilter === 'ALL' || new Date(s.saleDate).getFullYear() === Number(yearFilter)) && (paymentFilter === 'ALL' || s.paymentMethod === paymentFilter)); all=[...all].sort((a,b)=>new Date(b.saleDate)-new Date(a.saleDate)); setSales(all.slice(currentPage*pageSize,(currentPage+1)*pageSize)); setTotalPages(Math.ceil(all.length/pageSize)); setLoading(false); return; }
    try {
      const res = await api.get(`/sales?page=${currentPage}&size=${pageSize}`);
      if (res.data && res.data.content) {
        setSales(res.data.content);
        setTotalPages(res.data.totalPages || 0);
      }
    } catch (err) {
      toast.error('Failed to load sales history');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    if (isDemoMode()) { setProducts(DEMO_PRODUCTS); return; }
    try {
      const res = await api.get('/products?size=1000');
      if (res.data && res.data.content) setProducts(res.data.content);
    } catch {}
  };

  const handleAddItem = () => {
    if (!selectedProduct) { toast.error('Please select a product'); return; }
    const product = products.find(p => p.id === parseInt(selectedProduct));
    if (!product) return;
    if (newSale.items.find(item => item.productId === product.id)) { toast.error('Product already added'); return; }
    if (quantity > product.stockQuantity) { toast.error(`Only ${product.stockQuantity} in stock`); return; }
    setNewSale({ ...newSale, items: [...newSale.items, { productId: product.id, name: product.name, sku: product.sku, quantity: parseInt(quantity), price: product.sellingPrice, total: product.sellingPrice * parseInt(quantity) }] });
    setSelectedProduct(''); setQuantity(1);
  };

  const removeItem = (productId) => setNewSale({ ...newSale, items: newSale.items.filter(item => item.productId !== productId) });

  const calculateSubtotal = () => newSale.items.reduce((sum, item) => sum + item.total, 0);
  const calculateTotal = () => {
    const sub = calculateSubtotal();
    const disc = newSale.discountType === 'amount' ? Math.min(sub, Number(newSale.discountAmount || 0)) : sub * (Number(newSale.discountPercent || 0) / 100);
    const after = sub - disc;
    return after + after * (newSale.taxPercent / 100);
  };

  const handleSubmitSale = async (e) => {
    e.preventDefault();
    if (newSale.items.length === 0) { toast.error('Add at least one item'); return; }
    try {
      await api.post('/sales', { ...newSale, discountPercent: newSale.discountType === 'percent' ? Number(newSale.discountPercent || 0) : 0, discountAmount: newSale.discountType === 'amount' ? Number(newSale.discountAmount || 0) : 0, items: newSale.items.map(i => ({ productId: i.productId, quantity: i.quantity })) });
      toast.success('Transaction completed!');
      setShowModal(false);
      setNewSale({ customerName: '', customerPhone: '', customerEmail: '', paymentMethod: 'CASH', discountPercent: 0, discountAmount: 0, discountType: 'percent', taxPercent: 18, notes: '', items: [] });
      fetchSales();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create sale');
    }
  };

  const openDetail = (sale) => { setSelectedSale(sale); setShowDetailModal(true); };
  const confirmDeleteSale = (sale) => { setSaleToDelete(sale); setShowDeleteModal(true); };

  const handleDeleteSaleExec = async () => {
    if (!saleToDelete) return;
    setIsDeleting(true);
    try {
      await api.delete(`/sales/${saleToDelete.id}`);
      toast.success('Sale record removed');
      setShowDeleteModal(false);
      setSaleToDelete(null);
      fetchSales();
    } catch (err) {
      const msg = err.response?.status === 404 ? 'Endpoint not found — please restart the backend.' : 'Error deleting sale record';
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const exportPDF = () => {
    try {
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text('Business Analyzer - Sales Report', 14, 20);
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);
      autoTable(doc, {
        head: [['Invoice', 'Customer', 'Date', 'Total', 'Payment', 'Status']],
        body: sales.map(s => [s.invoiceNumber || 'N/A', s.customerName || 'Walk-in', new Date(s.saleDate).toLocaleDateString(), `₹${s.totalAmount?.toLocaleString('en-IN')}`, s.paymentMethod, s.status]),
        startY: 35, theme: 'grid', headStyles: { fillColor: [79, 70, 229] }
      });
      doc.save(`Sales_Report_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF Exported!');
    } catch { toast.error('Failed to generate PDF'); }
  };

  // Safe number formatter
  const fmt = (n) => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const paymentBadgeColor = { CASH: '#10b981', CARD: '#6366f1', UPI: '#f59e0b', BANK_TRANSFER: '#3b82f6' };

  return (
    <div className="fade-in">
      {/* Header */}
      {demoMode && <div className="demo-notice">Demo sales ledger · 600 sample orders across 2025–2026. New transactions and deletion are disabled to protect your live database.</div>}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'Space Grotesk', marginBottom: 4 }}>Sales & Billing</h1>
          <p style={{ color: 'var(--text-muted)' }}>Track transactions and generate invoices</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-outline" onClick={exportPDF}><Download size={18} /> PDF Report</button>
          {!demoMode && <button className="btn btn-primary" style={{ gap: 8 }} onClick={() => setShowModal(true)}><Plus size={18} /> New Transaction</button>}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: 12 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input type="text" placeholder="Search by invoice or customer..." className="form-control" style={{ paddingLeft: 40, width: '100%' }} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-control" style={{width:125}} value={yearFilter} onChange={e=>setYearFilter(e.target.value)}><option value="ALL">All years</option><option value="2025">2025</option><option value="2026">2026</option></select>
          <select className="form-control" style={{width:145}} value={paymentFilter} onChange={e=>setPaymentFilter(e.target.value)}><option value="ALL">All payments</option><option value="CASH">Cash</option><option value="UPI">UPI</option><option value="CARD">Card</option><option value="BANK_TRANSFER">Bank transfer</option></select>
          <select
            className="form-control" style={{ width: 200 }}
            value={sortBy} onChange={e => setSortBy(e.target.value)}
          >
            <option value="date-desc">Date: Newest First</option>
            <option value="date-asc">Date: Oldest First</option>
            <option value="amount-desc">Amount: High to Low</option>
            <option value="amount-asc">Amount: Low to High</option>
            <option value="profit-asc">Profit: Low to High</option>
            <option value="profit-desc">Profit: High to Low</option>
            <option value="customer-asc">Customer: A → Z</option>
            <option value="customer-desc">Customer: Z → A</option>
          </select>
          <button className="btn btn-outline" onClick={fetchSales}><RefreshCw size={18} className={loading ? 'animate-spin' : ''} /></button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ paddingLeft: 24 }}>Invoice #</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th style={{ textAlign: 'right', paddingRight: 24 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <TableSkeleton rows={5} cols={7} /> :
               sales.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>No transactions found</td></tr>
               ) : (
                [...sales]
                .filter(s =>
                  ((s.invoiceNumber || '').toLowerCase().includes(search.toLowerCase()) || (s.customerName || '').toLowerCase().includes(search.toLowerCase())) &&
                  (yearFilter === 'ALL' || new Date(s.saleDate).getFullYear() === Number(yearFilter)) &&
                  (paymentFilter === 'ALL' || s.paymentMethod === paymentFilter)
                )
                .sort((a, b) => {
                  if (sortBy === 'date-desc') return new Date(b.saleDate) - new Date(a.saleDate);
                  if (sortBy === 'date-asc')  return new Date(a.saleDate) - new Date(b.saleDate);
                  if (sortBy === 'amount-desc') return Number(b.totalAmount) - Number(a.totalAmount);
                  if (sortBy === 'amount-asc')  return Number(a.totalAmount) - Number(b.totalAmount);
                  if (sortBy === 'profit-desc') return Number(b.profit || 0) - Number(a.profit || 0);
                  if (sortBy === 'profit-asc') return Number(a.profit || 0) - Number(b.profit || 0);
                  if (sortBy === 'customer-asc')  return (a.customerName || '').localeCompare(b.customerName || '');
                  if (sortBy === 'customer-desc') return (b.customerName || '').localeCompare(a.customerName || '');
                  return 0;
                })
                .map(sale => (
                  <tr key={sale.id}>
                    <td style={{ paddingLeft: 24 }}>
                      <div style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'monospace', fontSize: 13 }}>{sale.invoiceNumber}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{sale.customerName || 'Walk-in'}</div>
                      {sale.customerPhone && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sale.customerPhone}</div>}
                    </td>
                    <td style={{ fontSize: 13 }}>{new Date(sale.saleDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td style={{ fontWeight: 700, color: '#10b981', fontSize: 15 }}>₹{fmt(sale.totalAmount)}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: `${paymentBadgeColor[sale.paymentMethod] || '#6366f1'}22`, color: paymentBadgeColor[sale.paymentMethod] || '#6366f1' }}>
                        {sale.paymentMethod}
                      </span>
                    </td>
                    <td><span className="badge badge-success">{sale.status}</span></td>
                    <td style={{ textAlign: 'right', paddingRight: 24 }}>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button className="btn btn-outline" style={{ padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }} onClick={() => openDetail(sale)} title="View Details">
                          <Eye size={14} /> View
                        </button>
                        <button className="btn btn-outline" style={{ padding: 6, color: 'var(--danger)' }} onClick={() => demoMode ? toast('Demo records are read-only.') : confirmDeleteSale(sale)} title="Delete"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && totalPages > 1 && (
          <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button className="btn btn-outline" disabled={currentPage === 0} onClick={() => setCurrentPage(p => p - 1)}>Prev</button>
            <span style={{ alignSelf: 'center' }}>Page {currentPage + 1} of {totalPages}</span>
            <button className="btn btn-outline" disabled={currentPage >= totalPages - 1} onClick={() => setCurrentPage(p => p + 1)}>Next</button>
          </div>
        )}
      </div>

      {/* ==================== SALE DETAIL MODAL ==================== */}
      {showDetailModal && selectedSale && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, backdropFilter: 'blur(8px)', padding: 16
        }}>
          <div className="card fade-in" style={{
            width: '100%', maxWidth: 700, maxHeight: '95vh', overflowY: 'auto',
            padding: 0, position: 'relative', border: '1px solid rgba(99,102,241,0.2)'
          }}>
            {/* Modal Header / Invoice Banner */}
            <div style={{
              background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
              padding: '28px 32px', borderRadius: '12px 12px 0 0',
              display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <FileText size={20} color="rgba(255,255,255,0.8)" />
                  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: 600, letterSpacing: 1 }}>INVOICE</span>
                </div>
                <div style={{ color: '#fff', fontSize: 24, fontWeight: 800, fontFamily: 'monospace', letterSpacing: 1 }}>{selectedSale.invoiceNumber}</div>
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 6 }}>
                  <Calendar size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
                  {new Date(selectedSale.saleDate).toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                <button onClick={() => setShowDetailModal(false)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 8, padding: 8, cursor: 'pointer', color: '#fff' }}><X size={20} /></button>
                <span style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                  <CheckCircle size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />{selectedSale.status}
                </span>
              </div>
            </div>

            <div style={{ padding: 32 }}>
              {/* Customer Info + Payment */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 28 }}>
                {/* Customer */}
                <div style={{ background: 'var(--bg-secondary)', borderRadius: 12, padding: 20 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: 'var(--text-muted)', marginBottom: 14, textTransform: 'uppercase' }}>Customer Info</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                        <User size={16} />
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Name</div>
                        <div style={{ fontWeight: 700 }}>{selectedSale.customerName || 'Walk-in Customer'}</div>
                      </div>
                    </div>
                    {selectedSale.customerPhone && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                          <Phone size={16} />
                        </div>
                        <div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Phone</div>
                          <div style={{ fontWeight: 600 }}>{selectedSale.customerPhone}</div>
                        </div>
                      </div>
                    )}
                    {selectedSale.customerEmail && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
                          <Mail size={16} />
                        </div>
                        <div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Email</div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{selectedSale.customerEmail}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Payment */}
                <div style={{ background: 'var(--bg-secondary)', borderRadius: 12, padding: 20 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: 'var(--text-muted)', marginBottom: 14, textTransform: 'uppercase' }}>Payment Details</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Method</div>
                      <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                        <CreditCard size={16} color={paymentBadgeColor[selectedSale.paymentMethod] || '#6366f1'} />
                        {selectedSale.paymentMethod}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Invoice ID</div>
                      <div style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: 13, marginTop: 4, color: 'var(--primary)' }}>#{selectedSale.id}</div>
                    </div>
                    {selectedSale.createdBy && (
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Created By</div>
                        <div style={{ fontWeight: 600, marginTop: 4 }}>{selectedSale.createdBy.username || selectedSale.createdBy}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-muted)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Package size={14} /> Items Purchased
                </div>
                <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: 'var(--bg-secondary)' }}>
                        <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Product</th>
                        <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Qty</th>
                        <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Unit Price</th>
                        <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedSale.items && selectedSale.items.length > 0 ? (
                        selectedSale.items.map((item, idx) => (
                          <tr key={idx} style={{ borderTop: '1px solid var(--border-color)', background: idx % 2 === 0 ? 'transparent' : 'var(--bg-secondary)' }}>
                            <td style={{ padding: '14px 16px' }}>
                              <div style={{ fontWeight: 700 }}>{item.product?.name || item.productName || `Product #${item.productId}`}</div>
                              {item.product?.sku && <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace', marginTop: 2 }}>{item.product.sku}</div>}
                              {item.product?.category && (
                                <span style={{ fontSize: 10, background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 7px', borderRadius: 10, fontWeight: 600, marginTop: 4, display: 'inline-block' }}>
                                  {item.product.category}
                                </span>
                              )}
                            </td>
                            <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                              <span style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '4px 12px', borderRadius: 20, fontWeight: 700, fontSize: 14 }}>{item.quantity}</span>
                            </td>
                            <td style={{ padding: '14px 16px', textAlign: 'right', color: 'var(--text-muted)' }}>₹{fmt(item.unitPrice)}</td>
                            <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 700, color: 'var(--text-primary)' }}>₹{fmt(item.lineTotal)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} style={{ padding: '30px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>No items data available</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bill Summary */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ minWidth: 280, background: 'var(--bg-secondary)', borderRadius: 12, padding: 20 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-muted)', marginBottom: 14 }}>Bill Summary</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
                      <span style={{ fontWeight: 600 }}>₹{fmt(selectedSale.subtotal)}</span>
                    </div>
                    {Number(selectedSale.discountAmount) > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                        <span style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Tag size={12} /> Discount ({Number(selectedSale.discountPercent || 0).toFixed(0)}%)
                        </span>
                        <span style={{ fontWeight: 600, color: '#ef4444' }}>-₹{fmt(selectedSale.discountAmount)}</span>
                      </div>
                    )}
                    {Number(selectedSale.taxAmount) > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                        <span style={{ color: 'var(--text-muted)' }}>GST ({Number(selectedSale.taxPercent || 0).toFixed(0)}%)</span>
                        <span style={{ fontWeight: 600 }}>₹{fmt(selectedSale.taxAmount)}</span>
                      </div>
                    )}
                    <div style={{ borderTop: '2px solid var(--border-color)', paddingTop: 12, marginTop: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 800, fontSize: 16 }}>Grand Total</span>
                      <span style={{ fontWeight: 800, fontSize: 22, color: '#10b981' }}>₹{fmt(selectedSale.totalAmount)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {selectedSale.notes && (
                <div style={{ marginTop: 20, background: '#fefce8', border: '1px solid #fde68a', borderRadius: 10, padding: '14px 18px' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#92400e', marginBottom: 4 }}>Note</div>
                  <div style={{ fontSize: 14, color: '#78350f' }}>{selectedSale.notes}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* New Transaction Modal */}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div className="card fade-in" style={{ width: '90%', maxWidth: 800, maxHeight: '95vh', overflowY: 'auto', padding: 32, position: 'relative' }}>
            <button onClick={() => setShowModal(false)} style={{ position: 'absolute', right: 24, top: 24, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={24} /></button>
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24, fontFamily: 'Space Grotesk' }}>New Transaction</h2>
            <form onSubmit={handleSubmitSale}>
              <div className="grid-2" style={{ marginBottom: 20 }}>
                <div>
                  <label className="form-label">Customer Name</label>
                  <input className="form-control" placeholder="Enter name" value={newSale.customerName} onChange={e => setNewSale({...newSale, customerName: e.target.value})} />
                </div>
                <div>
                  <label className="form-label">Phone Number</label>
                  <input className="form-control" placeholder="Enter phone" value={newSale.customerPhone} onChange={e => setNewSale({...newSale, customerPhone: e.target.value})} />
                </div>
              </div>
              <div style={{ background: 'var(--bg-secondary)', padding: 16, borderRadius: 12, marginBottom: 24 }}>
                <h4 style={{ marginBottom: 12, fontSize: 13, textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700 }}>Add Products</h4>
                <div style={{ display: 'flex', gap: 12 }}>
                  <select className="form-control" style={{ flex: 2 }} value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}>
                    <option value="">Select a product...</option>
                    {products.map(p => <option key={p.id} value={p.id} disabled={p.stockQuantity <= 0}>{p.name} ({p.stockQuantity} in stock) — ₹{p.sellingPrice}</option>)}
                  </select>
                  <input type="number" className="form-control" style={{ width: 80 }} value={quantity} onChange={e => setQuantity(e.target.value)} min="1" />
                  <button type="button" className="btn btn-primary" onClick={handleAddItem}>Add</button>
                </div>
              </div>
              {newSale.items.length > 0 && (
                <table className="table" style={{ marginBottom: 24 }}>
                  <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th><th></th></tr></thead>
                  <tbody>
                    {newSale.items.map(item => (
                      <tr key={item.productId}>
                        <td>{item.name}</td><td>{item.quantity}</td><td>₹{item.price}</td>
                        <td style={{ fontWeight: 600 }}>₹{item.total}</td>
                        <td><button type="button" onClick={() => removeItem(item.productId)} style={{ color: 'var(--danger)', background: 'none', border: 'none' }}><Trash2 size={16}/></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 20 }}>
                <div className="grid-2">
                  <div className="grid-2" style={{ gap: 16 }}>
                    <div>
                      <label className="form-label">Discount type</label>
                      <select className="form-control" value={newSale.discountType} onChange={e => setNewSale({...newSale, discountType: e.target.value})}><option value="percent">Percentage (%)</option><option value="amount">Fixed amount (₹)</option></select>
                      <input type="number" className="form-control" style={{marginTop:8}} value={newSale.discountType === 'percent' ? newSale.discountPercent : newSale.discountAmount} onChange={e => setNewSale({...newSale, [newSale.discountType === 'percent' ? 'discountPercent' : 'discountAmount']: Number(e.target.value)})} min="0" max={newSale.discountType === 'percent' ? 100 : calculateSubtotal()} step="0.01" placeholder={newSale.discountType === 'percent' ? 'Discount %' : 'Discount amount in ₹'} />
                    </div>
                    <div>
                      <label className="form-label">Payment Method</label>
                      <select className="form-control" value={newSale.paymentMethod} onChange={e => setNewSale({...newSale, paymentMethod: e.target.value})}>
                        <option value="CASH">Cash</option><option value="CARD">Card</option><option value="UPI">UPI</option><option value="BANK_TRANSFER">Bank Transfer</option>
                      </select>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Subtotal: ₹{calculateSubtotal().toLocaleString('en-IN')}</div>
                    <div style={{ fontSize: 24, fontWeight: 800, marginTop: 8 }}>Total: ₹{calculateTotal().toLocaleString('en-IN')}</div>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 32 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 32px' }}>Complete Sale</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, backdropFilter: 'blur(4px)' }}>
          <div className="card slide-up" style={{ maxWidth: 400, padding: 32, textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#fee2e2', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <AlertCircle size={32} />
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 12 }}>Delete Sale Record?</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: 14 }}>
              You are about to delete invoice <strong>{saleToDelete?.invoiceNumber}</strong>. This cannot be undone and will NOT revert stock levels.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowDeleteModal(false)} disabled={isDeleting}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1, background: '#ef4444', borderColor: '#ef4444' }} onClick={handleDeleteSaleExec} disabled={isDeleting}>
                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}