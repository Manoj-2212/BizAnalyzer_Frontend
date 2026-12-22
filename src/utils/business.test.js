import {
  isLowStock, money, moneyShort, percentChange, saleTotals, stockState, toCsv, topWithOthers
} from './business';
import { niceMax } from 'components/common/Charts';

test('sale totals take the discount off before GST', () => {
  const items = [{ price: 100, quantity: 2 }, { price: 50, quantity: 1 }];
  expect(saleTotals({ items, discountType: 'percent', discount: 10, taxPercent: 18 }))
    .toEqual({ subtotal: 250, discountAmount: 25, taxAmount: 40.5, total: 265.5 });
  expect(saleTotals({ items, discountType: 'amount', discount: 999, taxPercent: 18 }).total).toBe(0);
});

test('stock states cover every level', () => {
  const state = (stockQuantity) => stockState({ stockQuantity, lowStockThreshold: 20 });
  expect([0, 5, 20, 21, 101].map(state)).toEqual(['out', 'critical', 'low', 'healthy', 'overstock']);
  expect(isLowStock({ stockQuantity: 20, lowStockThreshold: 20 })).toBe(true);
});

test('amounts use Indian units', () => {
  expect([950, 45000, 747000, 28900000].map(moneyShort)).toEqual(['₹950', '₹45k', '₹7.5L', '₹2.9Cr']);
  expect(money(-1500)).toBe('-₹1,500');
});

test('no change is shown when there is nothing to compare with', () => {
  expect(percentChange(100, 0)).toBeNull();
  expect(percentChange(150, 100)).toBe(50);
});

test('small rows are added up as Others', () => {
  const rows = [5, 4, 3, 2, 1].map((value, i) => ({ name: `c${i}`, value }));
  expect(topWithOthers(rows, 2)).toEqual([rows[0], rows[1], { name: 'Others', value: 6 }]);
});

test('CSV cells cannot run as formulas', () => {
  expect(toCsv([['=1+1', 'a "b"', -5]])).toBe('"\'=1+1","a ""b""","-5"');
});

test('chart scales round up to a readable number', () => {
  expect([0, 95, 130, 3400000].map(niceMax)).toEqual([4, 100, 160, 4000000]);
});
