import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  TrendingUp, DollarSign,
  ShoppingCart, Package, RefreshCw,
  Calendar, Award, TrendingDown, AlertTriangle
} from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { DEMO_PRODUCTS, DEMO_SALES, isDemoMode } from '../../data/demoData';

const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#06b6d4','#8b5cf6', '#ec4899', '#0ea5e9'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#1a2235', border: '1px solid #2d3748', borderRadius: 10, padding: '10px 14px', fontSize: 13, boxShadow: '0 10px 15px -3px rgba(0,0,0,0.4)' }}>
        <p style={{ color: '#94a3b8', marginBottom: 6, fontWeight: 700 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, fontWeight: 600 }}>
            {p.name}: ₹{Number(p.value).toLocaleString('en-IN')}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Reports() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const demoMode = isDemoMode();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    if (isDemoMode()) { setSales(DEMO_SALES); setProducts(DEMO_PRODUCTS); setLoading(false); return; }
    try {
      const [salesRes, productsRes] = await Promise.all([
        api.get('/sales?size=2000'),
        api.get('/products?size=2000')
      ]);

      const salesData = salesRes.data.content || salesRes.data || [];
      const productsData = productsRes.data.content || productsRes.data || [];
      setSales(Array.isArray(salesData) ? salesData : []);
      setProducts(Array.isArray(productsData) ? productsData : []);
    } catch (err) {
      console.error('Reports error:', err);
      toast.error('Failed to load analytical reports');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 16 }}>
      <RefreshCw className="animate-spin" size={40} color="var(--primary)" />
      <p style={{ color: 'var(--text-muted)' }}>Generating comprehensive reports...</p>
    </div>
  );

  // Filter sales by the selected year first, then month
  const yearSales = sales.filter(s => new Date(s.saleDate).getFullYear() === parseInt(selectedYear));

  const filteredSales = selectedMonth === 'all'
    ? yearSales
    : yearSales.filter(s => new Date(s.saleDate).getMonth() === parseInt(selectedMonth));

  const totalRevenue = filteredSales.reduce((acc, s) => acc + (Number(s.totalAmount) || 0), 0);
  const totalProfit  = filteredSales.reduce((acc, s) => acc + (Number(s.profit) || 0), 0);

  const totalSalesCount = filteredSales.length;
  const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0;
  const avgOrderValue = totalSalesCount > 0 ? (totalRevenue / totalSalesCount).toFixed(0) : 0;

  // Build monthly bar chart from locally filtered year sales
  const chartData = MONTHS_SHORT.map((mon, idx) => {
    const monthSales = yearSales.filter(s => new Date(s.saleDate).getMonth() === idx);
    return {
      month: mon,
      revenue: monthSales.reduce((acc, s) => acc + (Number(s.totalAmount) || 0), 0),
      profit:  monthSales.reduce((acc, s) => acc + (Number(s.profit) || 0), 0)
    };
  }).filter(d => d.revenue > 0 || d.profit > 0); // hide months with no data

  const buildPieData = (data, field, labelField) => {
    const raw = data.reduce((acc, item) => {
      const label = item[labelField] || 'Unknown';
      const val = Number(item[field] || 0);
      acc[label] = (acc[label] || 0) + val;
      return acc;
    }, {});

    const sorted = Object.entries(raw)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    if (sorted.length <= 8) return sorted;
    const top = sorted.slice(0, 7);
    const other = sorted.slice(7).reduce((acc, curr) => acc + curr.value, 0);
    return [...top, { name: 'Others', value: other }];
  };

  const categoryData = buildPieData(products, 'stockQuantity', 'category');
  const paymentData = buildPieData(filteredSales, 'totalAmount', 'paymentMethod');

  return (
    <div className="fade-in">
      {demoMode && <div className="demo-notice">Demo reporting workspace · 600 consistent sample transactions and 120 products across 2025–2026. No database records were changed.</div>}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'Space Grotesk' }}>Reports & Insights</h1>
          <p style={{ color: 'var(--text-muted)' }}>Business intelligence and trend analysis</p>
        </div>
        
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {/* Year Selector */}
          <select
            className="form-control"
            style={{ width: 100, fontWeight: 700, background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}
            value={selectedYear}
            onChange={e => { setSelectedYear(e.target.value); setSelectedMonth('all'); }}
          >
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>

          {/* Month Selector */}
          <div style={{ position: 'relative' }}>
            <Calendar size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <select
              className="form-control"
              style={{ paddingLeft: 40, width: 180, background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
            >
              <option value="all">All Months</option>
              {MONTHS_FULL.map((m, i) => (
                <option key={m} value={i}>{m}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-outline" style={{ padding: 10 }} onClick={fetchData}>
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 32 }}>
        {[
          { label: 'Revenue', value: '₹' + Number(totalRevenue).toLocaleString('en-IN'), icon: DollarSign, color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
          { label: 'Profit', value: '₹' + Number(totalProfit).toLocaleString('en-IN'), icon: TrendingUp, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
          { label: 'Margin', value: profitMargin + '%', icon: Package, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
          { label: 'Avg Order', value: '₹' + Number(avgOrderValue).toLocaleString('en-IN'), icon: ShoppingCart, color: '#06b6d4', bg: 'rgba(6,182,212,0.1)' }
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card no-hover" style={{ padding: '24px 20px', borderLeft: `4px solid ${color}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={18} color={color} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{label}</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'Space Grotesk' }}>{value}</div>
          </div>
        ))}
      </div>

      <div className="grid-3" style={{ gap: 24, marginBottom: 32 }}>
        <div className="card" style={{ gridColumn: 'span 2', padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>Growth Trend (Yearly)</h3>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Revenue vs Profit</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="month" stroke="#475569" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" fill="var(--primary)" radius={[4,4,0,0]} barSize={30} />
              <Bar dataKey="profit" fill="#10b981" radius={[4,4,0,0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Payment Methods</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={paymentData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={4} dataKey="value">
                {paymentData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={v => '₹' + Number(v).toLocaleString()} />
              <Legend verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: 11, paddingTop: 10, opacity: 0.8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2" style={{ gap: 24, marginBottom: 32 }}>
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 24 }}>Inventory Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={75} outerRadius={105} paddingAngle={2} dataKey="value" stroke="none">
                {categoryData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1a2235', border: 'none', borderRadius: 8, color: '#fff' }} />
              <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: 10, paddingTop: 20 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 24 }}>Payment Methods</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={paymentData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={4} dataKey="value">
                {paymentData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={v => '₹' + Number(v).toLocaleString()} />
              <Legend verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: 11, paddingTop: 10, opacity: 0.8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Product Performance Section ── */}
      {(() => {
        // Build a map: productName → totalQtySold (in filtered period)
        const soldMap = {};
        filteredSales.forEach(sale => {
          (sale.items || []).forEach(item => {
            const name = item.product?.name || 'Unknown';
            soldMap[name] = (soldMap[name] || 0) + (item.quantity || 0);
          });
        });

        // Rank all products that have been sold
        const ranked = Object.entries(soldMap)
          .map(([name, qty]) => ({ name, qty }))
          .sort((a, b) => b.qty - a.qty);

        const topSellers   = ranked.slice(0, 8);
        const leastSellers = [...ranked].sort((a, b) => a.qty - b.qty).slice(0, 8);

        // Dead stock: products that appear in inventory but had 0 sales this period
        const soldNames = new Set(Object.keys(soldMap));
        const deadStock = products
          .filter(p => !soldNames.has(p.name))
          .slice(0, 8);

        const maxQty = topSellers[0]?.qty || 1;

        const colStyle = { flex: 1, minWidth: 0 };

        const rankColor = (i) => {
          if (i === 0) return '#f59e0b';
          if (i === 1) return '#94a3b8';
          if (i === 2) return '#cd7f32';
          return 'var(--text-muted)';
        };

        return (
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, fontFamily: 'Space Grotesk', color: 'var(--text-primary)' }}>
                Product Performance
              </h2>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
                {selectedMonth === 'all' ? 'All Time' : MONTHS_FULL[selectedMonth]}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 20 }}>
              {/* ── TOP SELLERS ── */}
              <div style={{ ...colStyle, background: 'var(--bg-card)', borderRadius: 16, padding: 24, border: '1px solid rgba(99,102,241,0.2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Award size={18} color="#6366f1" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>Most Sold</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>By units sold</div>
                  </div>
                </div>
                {topSellers.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No sales in this period.</p>
                ) : topSellers.map((item, i) => (
                  <div key={i} style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: 800, color: rankColor(i), minWidth: 20 }}>#{i + 1}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{item.name}</span>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#6366f1', whiteSpace: 'nowrap', marginLeft: 8 }}>{item.qty} units</span>
                    </div>
                    <div style={{ height: 5, background: 'var(--bg-secondary)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ width: `${(item.qty / maxQty) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #8b5cf6)', borderRadius: 3, transition: 'width 0.6s ease' }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* ── LEAST SELLERS ── */}
              <div style={{ ...colStyle, background: 'var(--bg-card)', borderRadius: 16, padding: 24, border: '1px solid rgba(245,158,11,0.2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <TrendingDown size={18} color="#f59e0b" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>Slow Movers</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Least units sold</div>
                  </div>
                </div>
                {leastSellers.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No sales in this period.</p>
                ) : leastSellers.map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < leastSellers.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 18 }}>{i === 0 ? '🐢' : i === 1 ? '⚠️' : '📉'}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{item.name}</span>
                    </div>
                    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: 'rgba(245,158,11,0.12)', color: '#f59e0b', whiteSpace: 'nowrap', marginLeft: 8 }}>
                      {item.qty} units
                    </span>
                  </div>
                ))}
              </div>

              {/* ── DEAD STOCK ── */}
              <div style={{ ...colStyle, background: 'var(--bg-card)', borderRadius: 16, padding: 24, border: '1px solid rgba(239,68,68,0.2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <AlertTriangle size={18} color="#ef4444" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>Dead Stock</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Zero sales this period</div>
                  </div>
                </div>
                {deadStock.length === 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0', gap: 8 }}>
                    <span style={{ fontSize: 28 }}>🎉</span>
                    <span style={{ fontSize: 13, color: '#10b981', fontWeight: 700 }}>All products sold!</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>No dead stock this period</span>
                  </div>
                ) : deadStock.map((p, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < deadStock.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.category} · {p.stockQuantity} in stock</div>
                    </div>
                    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: 'rgba(239,68,68,0.1)', color: '#ef4444', whiteSpace: 'nowrap', marginLeft: 8 }}>
                      0 sold
                    </span>
                  </div>
                ))}
                {products.filter(p => !soldNames.has(p.name)).length > 8 && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 12 }}>
                    +{products.filter(p => !soldNames.has(p.name)).length - 8} more items
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}