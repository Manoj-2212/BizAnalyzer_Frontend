export const money = (n) =>
  `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export const STOCK_STATES = {
  out: { label: 'Out of stock', color: '#ef4444' },
  critical: { label: 'Critical', color: '#fb7185' },
  low: { label: 'Low', color: '#f59e0b' },
  healthy: { label: 'Healthy', color: '#10b981' },
  overstock: { label: 'Overstock', color: '#8b7cff' }
};

export const stockState = (product) => {
  const stock = Number(product.stockQuantity);
  const threshold = Number(product.lowStockThreshold ?? 10);
  if (stock <= 0) return 'out';
  if (stock <= threshold && stock <= Math.max(2, Math.floor(threshold * 0.25))) return 'critical';
  if (stock <= threshold) return 'low';
  if (stock > threshold * 5) return 'overstock';
  return 'healthy';
};

export const isLowStock = (product) =>
  ['out', 'critical', 'low'].includes(stockState(product));

// Years that have sales, newest first. Always includes the current year.
export const salesYears = (sales, now = new Date()) => {
  const years = new Set([now.getFullYear()]);
  sales.forEach(s => {
    const year = new Date(s.saleDate).getFullYear();
    if (year) years.add(year);
  });
  return [...years].sort((a, b) => b - a);
};

export const inPeriod = (sale, year, month = 'all') => {
  const date = new Date(sale.saleDate);
  return date.getFullYear() === Number(year) &&
    (month === 'all' || date.getMonth() === Number(month));
};

export const sumBy = (rows, field) =>
  rows.reduce((total, row) => total + Number(row[field] || 0), 0);

export const revenueByCategory = (sales) => {
  const totals = {};
  sales.forEach(s => (s.items || []).forEach(item => {
    const name = item.product?.category || 'Other';
    totals[name] = (totals[name] || 0) + Number(item.lineTotal || 0);
  }));
  return Object.entries(totals)
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value);
};

export const unitsByProduct = (sales) => {
  const units = {};
  sales.forEach(s => (s.items || []).forEach(item => {
    const id = item.product?.id;
    if (id != null) units[id] = (units[id] || 0) + Number(item.quantity || 0);
  }));
  return units;
};
