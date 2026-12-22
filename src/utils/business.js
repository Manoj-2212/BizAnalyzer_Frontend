export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const PALETTE = ['#8b7cff', '#27c9a5', '#f6b94a', '#f0788b', '#55b8e8', '#e58bb5', '#82c66b', '#94a3b8'];

const rupees = (n, digits) => {
  const value = Number(n || 0);
  const text = Math.abs(value).toLocaleString('en-IN', {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  });
  return `${value < 0 ? '-' : ''}₹${text}`;
};

export const money = (n) => rupees(n, 0);
export const moneyExact = (n) => rupees(n, 2);

// 7,47,000 becomes ₹7.5L and 2,89,00,000 becomes ₹2.9Cr
export const moneyShort = (n) => {
  const value = Number(n || 0);
  if (Math.abs(value) >= 1e7) return `₹${(value / 1e7).toFixed(1)}Cr`;
  if (Math.abs(value) >= 1e5) return `₹${(value / 1e5).toFixed(1)}L`;
  if (Math.abs(value) >= 1e3) return `₹${Math.round(value / 1e3)}k`;
  return `₹${Math.round(value)}`;
};

export const count = (n) => Number(n || 0).toLocaleString('en-IN');

export const PAYMENTS = {
  CASH: { label: 'Cash', color: '#34d399' },
  UPI: { label: 'UPI', color: '#fbbf24' },
  CARD: { label: 'Card', color: '#a5b4fc' },
  BANK_TRANSFER: { label: 'Bank transfer', color: '#7dd3fc' }
};
export const paymentLabel = (method) => PAYMENTS[method]?.label || method || 'Other';

export const shortDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

export const STOCK_STATES = {
  out: { label: 'Out of stock', color: '#f87171' },
  critical: { label: 'Critical', color: '#fb7185' },
  low: { label: 'Low', color: '#fbbf24' },
  healthy: { label: 'Healthy', color: '#34d399' },
  overstock: { label: 'Overstock', color: '#a78bfa' }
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

export const percentChange = (now, before) =>
  Number(before) ? ((Number(now) - Number(before)) / Number(before)) * 100 : null;

export const formatPercent = (value) =>
  `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;

// Keeps the largest rows and adds the rest up as "Others".
export const topWithOthers = (rows, limit = 7) => {
  if (rows.length <= limit + 1) return rows;
  const rest = rows.slice(limit).reduce((sum, r) => sum + Number(r.value), 0);
  return [...rows.slice(0, limit), { name: 'Others', value: rest }];
};

const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

// Same order as the server: discount first, then GST on what is left.
export const saleTotals = ({ items, discountType, discount, taxPercent }) => {
  const subtotal = round(items.reduce((sum, i) => sum + Number(i.price) * Number(i.quantity || 0), 0));
  const value = Math.max(0, Number(discount || 0));
  const discountAmount = round(discountType === 'amount'
    ? Math.min(subtotal, value)
    : subtotal * (Math.min(100, value) / 100));
  const taxAmount = round((subtotal - discountAmount) * (Number(taxPercent || 0) / 100));
  return { subtotal, discountAmount, taxAmount, total: round(subtotal - discountAmount + taxAmount) };
};

// Spreadsheet apps run cells that start with these characters as formulas.
const csvCell = (value) => {
  let text = String(value ?? '');
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};
export const toCsv = (rows) => rows.map(r => r.map(csvCell).join(',')).join('\n');

export const downloadCsv = (filename, rows) => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff', toCsv(rows)], { type: 'text/csv' }));
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
};
