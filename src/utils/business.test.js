import {
  inPeriod, isLowStock, revenueByCategory, salesYears, stockState, unitsByProduct
} from './business';

const sales = [
  { saleDate: '2025-03-10T10:00:00', items: [
    { quantity: 2, lineTotal: 200, product: { id: 1, category: 'Books' } },
    { quantity: 1, lineTotal: 500, product: { id: 2, category: 'Toys' } }
  ] },
  { saleDate: '2026-01-05T10:00:00', items: [
    { quantity: 3, lineTotal: 400, product: { id: 1, category: 'Books' } }
  ] }
];

test('category revenue uses the line totals sent by the API', () => {
  expect(revenueByCategory(sales)).toEqual([
    { name: 'Books', value: 600 },
    { name: 'Toys', value: 500 }
  ]);
});

test('units sold are totalled per product', () => {
  expect(unitsByProduct(sales)).toEqual({ 1: 5, 2: 1 });
});

test('stock states cover every level', () => {
  const state = (stockQuantity) => stockState({ stockQuantity, lowStockThreshold: 20 });
  expect([0, 5, 20, 21, 101].map(state))
    .toEqual(['out', 'critical', 'low', 'healthy', 'overstock']);
  expect(isLowStock({ stockQuantity: 20, lowStockThreshold: 20 })).toBe(true);
});

test('years come from the data and include the current year', () => {
  expect(salesYears(sales, new Date(2027, 0, 1))).toEqual([2027, 2026, 2025]);
});

test('period filter matches year and month', () => {
  expect(inPeriod(sales[0], '2025', '2')).toBe(true);
  expect(inPeriod(sales[0], '2025', '3')).toBe(false);
  expect(inPeriod(sales[0], '2026')).toBe(false);
});
