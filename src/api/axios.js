import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CircleDollarSign,
  Download,
  Package,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Users,
  Wallet,
  AlertTriangle
} from 'lucide-react';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

import api from '../../api/axios';
import toast from 'react-hot-toast';
import {
  DEMO_PRODUCTS,
  DEMO_SALES,
  isDemoMode
} from '../../data/demoData';

const money = n =>
  `₹${Number(n || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 0
  })}`;

const months = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const palette = [
  '#8b7cff', '#27c9a5', '#f6b94a', '#f0788b',
  '#55b8e8', '#b38af5', '#e58bb5', '#82c66b'
];

const PanelTitle = ({ title, subtitle, action }) => (
  <div className="panel-heading">
    <div>
      <h3>{title}</h3>
      {subtitle && <p>{subtitle}</p>}
    </div>
    {action}
  </div>
);

export default function Dashboard() {
  const [demo] = useState(isDemoMode());
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState('2026');
  const [month, setMonth] = useState('all');

  const load = async () => {
    setLoading(true);

    if (demo) {
      setSales(DEMO_SALES);
      setProducts(DEMO_PRODUCTS);
      setLoading(false);
      return;
    }

    try {
      const [s, p] = await Promise.all([
        api.get('/sales?size=2000'),
        api.get('/products?size=2000')
      ]);

      setSales(
        Array.isArray(s.data?.content)
          ? s.data.content
          : Array.isArray(s.data)
            ? s.data
            : []
      );

      setProducts(
        Array.isArray(p.data?.content)
          ? p.data.content
          : Array.isArray(p.data)
            ? p.data
            : []
      );

    } catch (e) {
      console.error(e);
      toast.error('Could not load live business data.');
      setSales([]);
      setProducts([]);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo]);

  const yearSales = useMemo(
    () =>
      sales.filter(
        s => new Date(s.saleDate).getFullYear() === Number(year)
      ),
    [sales, year]
  );

  const filtered = useMemo(
    () =>
      yearSales.filter(
        s =>
          month === 'all' ||
          new Date(s.saleDate).getMonth() === Number(month)
      ),
    [yearSales, month]
  );

  const previous = useMemo(
    () =>
      sales.filter(
        s =>
          new Date(s.saleDate).getFullYear() === Number(year) - 1
      ),
    [sales, year]
  );

  const revenue = filtered.reduce(
    (a, s) => a + Number(s.totalAmount || 0),
    0
  );

  const profit = filtered.reduce(
    (a, s) => a + Number(s.profit || 0),
    0
  );

  const units = filtered.reduce(
    (a, s) =>
      a +
      (s.items || []).reduce(
        (x, i) => x + Number(i.quantity || 0),
        0
      ),
    0
  );

  const lowStock = products.filter(
    p =>
      Number(p.stockQuantity) <=
      Number(p.lowStockThreshold || 10)
  ).length;

  const inventoryValue = products.reduce(
    (a, p) =>
      a +
      Number(p.costPrice || 0) *
      Number(p.stockQuantity || 0),
    0
  );

  const avgOrder = filtered.length
    ? revenue / filtered.length
    : 0;

  const prevRevenue = previous.reduce(
    (a, s) => a + Number(s.totalAmount || 0),
    0
  );

  const growth = prevRevenue
    ? ((revenue - prevRevenue) / prevRevenue) * 100
    : 0;

  const monthly = months.map((name, i) => {
    const rows = yearSales.filter(
      s => new Date(s.saleDate).getMonth() === i
    );

    return {
      name,
      revenue: Math.round(
        rows.reduce(
          (a, s) => a + Number(s.totalAmount || 0),
          0
        )
      ),
      profit: Math.round(
        rows.reduce(
          (a, s) => a + Number(s.profit || 0),
          0
        )
      ),
      orders: rows.length
    };
  });

  const categoryMap = {};

  filtered.forEach(s =>
    (s.items || []).forEach(it => {
      const name =
        it.product?.category ||
        products.find(p => p.id === it.productId)?.category ||
        'Other';

      categoryMap[name] =
        (categoryMap[name] || 0) +
        Number(
          it.total ||
          Number(it.price || 0) * Number(it.quantity || 0)
        );
    })
  );

  const categoryData = Object.entries(categoryMap)
    .map(([name, value]) => ({
      name,
      value: Math.round(value)
    }))
    .sort((a, b) => b.value - a.value);

  const productMap = {};

  filtered.forEach(s =>
    (s.items || []).forEach(it => {
      const name =
        it.product?.name ||
        products.find(p => p.id === it.productId)?.name ||
        'Product';

      productMap[name] =
        (productMap[name] || 0) + Number(it.quantity || 0);
    })
  );

  const topProducts = Object.entries(productMap)
    .map(([name, quantity]) => ({
      name,
      quantity
    }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 6);

  const recent = filtered.slice(0, 7);

  const cards = [
    {
      label: 'Gross revenue',
      value: money(revenue),
      icon: CircleDollarSign,
      color: '#8b7cff',
      note: `${growth >= 0 ? '+' : ''}${growth.toFixed(1)}% vs ${Number(year) - 1}`,
      up: growth >= 0
    },
    {
      label: 'Net profit',
      value: money(profit),
      icon: Wallet,
      color: '#27c9a5',
      note: `${revenue ? ((profit / revenue) * 100).toFixed(1) : 0}% profit margin`,
      up: profit >= 0
    },
    {
      label: 'Orders processed',
      value: filtered.length.toLocaleString('en-IN'),
      icon: ShoppingBag,
      color: '#f6b94a',
      note: `${units.toLocaleString('en-IN')} units sold`,
      up: true
    },
    {
      label: 'Average order value',
      value: money(avgOrder),
      icon: Activity,
      color: '#55b8e8',
      note: 'Per completed transaction',
      up: true
    },
    {
      label: 'Products in catalog',
      value: products.length.toLocaleString('en-IN'),
      icon: Package,
      color: '#b38af5',
      note: `${new Set(products.map(p => p.category)).size} active categories`,
      up: true
    },
    {
      label: 'Inventory at cost',
      value: money(inventoryValue),
      icon: BarChart3,
      color: '#e58bb5',
      note: 'Current stock valuation',
      up: true
    },
    {
      label: 'Low stock items',
      value: lowStock.toLocaleString('en-IN'),
      icon: AlertTriangle,
      color: '#f0788b',
      note: 'Needs replenishment review',
      up: false
    },
    {
      label: 'Active customers',
      value: new Set(
        filtered.map(s => s.customerName).filter(Boolean)
      ).size.toLocaleString('en-IN'),
      icon: Users,
      color: '#82c66b',
      note: 'Customers in selected period',
      up: true
    }
  ];

  const exportCSV = () => {
    const rows = [
      ['Invoice', 'Customer', 'Date', 'Revenue', 'Profit', 'Payment'],
      ...filtered.map(s => [
        s.invoiceNumber || s.id,
        s.customerName || 'Walk-in',
        s.saleDate,
        s.totalAmount,
        s.profit,
        s.paymentMethod
      ])
    ];

    const csv = rows
      .map(r =>
        r.map(v =>
          `"${String(v ?? '').replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n');

    const a = document.createElement('a');

    a.href = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv' })
    );

    a.download = `BizAnalyzer_${year}_sales.csv`;
    a.click();

    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="fade-in analytics-page">

      <div className="dashboard-hero">
        <div>
          <div className="eyebrow">
            <Sparkles size={14} /> BUSINESS INTELLIGENCE
          </div>

          <h1>
            Good business starts with <span>clear numbers.</span>
          </h1>

          <p>
            Your performance at a glance. Explore revenue,
            profitability, inventory health and customer activity.
          </p>
        </div>

        <div className="hero-actions">
          <div className="data-context">
            <span className={`status-dot ${demo ? 'demo' : 'live'}`}></span>
            {demo ? 'Illustrative preview data' : 'Live business database'}
          </div>

          <button className="btn btn-outline" onClick={load}>
            <RefreshCw size={16} /> Refresh
          </button>

          <button className="btn btn-primary" onClick={exportCSV}>
            <Download size={16} /> Export
          </button>
        </div>
      </div>

      <div className="analytics-toolbar">
        <div className="data-context">
          <span className={`status-dot ${demo ? 'demo' : 'live'}`}></span>
          {demo
            ? 'Illustrative demo workspace · isolated from your database'
            : 'Live business records · synchronized with your database'}
        </div>

        <div className="filter-row">
          <select
            value={year}
            onChange={e => {
              setYear(e.target.value);
              setMonth('all');
            }}
          >
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>

          <select
            value={month}
            onChange={e => setMonth(e.target.value)}
          >
            <option value="all">All months</option>
            {months.map((m, i) => (
              <option key={m} value={i}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <RefreshCw className="animate-spin" />
          Loading business intelligence…
        </div>
      ) : (
        <>
          <div className="metric-grid">
            {cards.map(c => (
              <div className="metric-card" key={c.label}>
                <div className="metric-top">
                  <span
                    className="metric-icon"
                    style={{ '--metric-color': c.color }}
                  >
                    <c.icon size={19} />
                  </span>

                  <span className={`metric-trend ${c.up ? 'positive' : 'negative'}`}>
                    {c.up
                      ? <ArrowUpRight size={14} />
                      : <ArrowDownRight size={14} />}
                    {' '}{c.note}
                  </span>
                </div>

                <div className="metric-label">{c.label}</div>
                <div className="metric-value">{c.value}</div>
              </div>
            ))}
          </div>

          <div className="analytics-grid main-charts">

            <section className="panel chart-panel">
              <PanelTitle
                title="Revenue & profit"
                subtitle={`${year} monthly performance`}
              />

              <div className="chart-legend">
                <span><i style={{ background: '#8b7cff' }} />Revenue</span>
                <span><i style={{ background: '#27c9a5' }} />Profit</span>
              </div>

              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monthly}>
                  <defs>
                    <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b7cff" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#8b7cff" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid stroke="var(--chart-grid)" vertical={false} />

                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  />

                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    tickFormatter={v =>
                      v >= 100000
                        ? `₹${(v / 100000).toFixed(1)}L`
                        : v >= 1000
                          ? `₹${(v / 1000).toFixed(0)}k`
                          : `₹${v}`
                    }
                  />

                  <Tooltip
                    formatter={v => money(v)}
                    contentStyle={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: 12
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#8b7cff"
                    strokeWidth={3}
                    fill="url(#revFill)"
                  />

                  <Area
                    type="monotone"
                    dataKey="profit"
                    name="Profit"
                    stroke="#27c9a5"
                    strokeWidth={2.5}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </section>

            <section className="panel chart-panel">
              <PanelTitle
                title="Category contribution"
                subtitle="Revenue mix for selected period"
              />

              {categoryData.length ? (
                <>
                  <ResponsiveContainer width="100%" height={245}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={65}
                        outerRadius={96}
                        paddingAngle={3}
                      >
                        {categoryData.map((d, i) => (
                          <Cell
                            key={d.name}
                            fill={palette[i % palette.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={v => money(v)}
                        contentStyle={{
                          background: 'var(--bg-card)',
                          border: '1px solid var(--border)',
                          borderRadius: 12
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="category-legend">
                    {categoryData.slice(0, 5).map((d, i) => (
                      <div key={d.name}>
                        <span>
                          <i style={{ background: palette[i % palette.length] }} />
                          {d.name}
                        </span>
                        <b>{money(d.value)}</b>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="empty-state">
                  No category sales in this period.
                </div>
              )}
            </section>

          </div>

          <div className="analytics-grid lower-charts">

            <section className="panel chart-panel">
              <PanelTitle
                title="Best-selling products"
                subtitle="Units sold · selected year and month"
              />

              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={topProducts}
                  layout="vertical"
                  margin={{ left: 10, right: 20 }}
                >
                  <CartesianGrid
                    stroke="var(--chart-grid)"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={130}
                    tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: 12
                    }}
                  />

                  <Bar
                    dataKey="quantity"
                    name="Units sold"
                    fill="#55b8e8"
                    radius={[0, 6, 6, 0]}
                    barSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </section>

            <section className="panel chart-panel">
              <PanelTitle
                title="Year-on-year snapshot"
                subtitle="Revenue comparison"
              />

              <div className="compare-highlight">
                <div>
                  <span>{Number(year) - 1}</span>
                  <strong>{money(prevRevenue)}</strong>
                </div>

                <div>
                  <span>{year}</span>
                  <strong>
                    {money(
                      yearSales.reduce(
                        (a, s) => a + Number(s.totalAmount || 0),
                        0
                      )
                    )}
                  </strong>
                </div>
              </div>

              <div className="compare-bar">
                <span
                  style={{
                    width: `${Math.min(
                      100,
                      prevRevenue
                        ? prevRevenue / Math.max(prevRevenue, revenue) * 100
                        : 0
                    )}%`
                  }}
                />
              </div>

              <div className={`growth-callout ${growth >= 0 ? 'positive' : 'negative'}`}>
                {growth >= 0 ? '+' : ''}
                {growth.toFixed(1)}%
                <small>
                  change in selected year revenue vs {Number(year) - 1}
                </small>
              </div>

              <p className="compare-footnote">
                Comparison uses all available transactions for each year;
                the main KPI cards respect the month filter.
              </p>
            </section>

          </div>

          <section className="panel recent-panel">
            <PanelTitle
              title="Recent transactions"
              subtitle={`${filtered.length.toLocaleString('en-IN')} transactions in selected period`}
              action={<span className="table-caption">Showing latest 7</span>}
            />

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Payment</th>
                    <th className="align-right">Revenue</th>
                    <th className="align-right">Profit</th>
                  </tr>
                </thead>

                <tbody>
                  {recent.map(s => (
                    <tr key={s.id}>
                      <td>
                        <b className="invoice-code">
                          {s.invoiceNumber || `#${s.id}`}
                        </b>
                      </td>

                      <td>{s.customerName || 'Walk-in'}</td>

                      <td>
                        {new Date(s.saleDate).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </td>

                      <td>
                        {(s.items || []).reduce(
                          (a, i) => a + Number(i.quantity || 0),
                          0
                        )} units
                      </td>

                      <td>
                        <span className="payment-pill">
                          {s.paymentMethod || '—'}
                        </span>
                      </td>

                      <td className="align-right amount-cell">
                        {money(s.totalAmount)}
                      </td>

                      <td className="align-right profit-cell">
                        {money(s.profit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {recent.length === 0 && (
                <div className="empty-state">
                  No transactions found for this period.
                </div>
              )}
            </div>
          </section>

        </>
      )}
    </div>
  );
}