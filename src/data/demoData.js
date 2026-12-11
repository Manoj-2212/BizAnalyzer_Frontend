// Deterministic, browser-only showcase data. Nothing is written to the backend/database.
const categories = {
  Electronics: ['Smartphones', 'Laptops', 'Tablets', 'Headphones', 'Smartwatches', 'Cameras', 'Accessories'],
  Grocery: ['Rice', 'Pulses', 'Cooking Oil', 'Snacks', 'Beverages', 'Dairy', 'Packaged Foods'],
  Clothing: ["Men's Wear", "Women's Wear", "Kids' Wear", 'Footwear', 'Accessories'],
  Stationery: ['Notebooks', 'Pens', 'Office Supplies', 'Art Supplies', 'School Supplies'],
  Hardware: ['Tools', 'Electrical Items', 'Plumbing', 'Construction Materials', 'Safety Equipment']
};
const brands = ['Nova', 'Vertex', 'Aster', 'UrbanCart', 'PrimeChoice', 'Everest', 'BluePeak', 'DailyNeeds', 'Craftline', 'Metro'];
const customers = ['Aarav Sharma','Ananya Reddy','Rahul Verma','Priya Nair','Ishaan Gupta','Meera Iyer','Arjun Rao','Diya Patel','Kabir Khan','Saanvi Das','Vikram Joshi','Nisha Kapoor','Rohan Mehta','Aditi Menon','Karthik Rao','Sneha Shah','Aditya Kulkarni','Pooja Singh','Varun Reddy','Neha Jain','Siddharth Bose','Ira Malhotra','Manav Pillai','Tara Chawla','Devika Rao','Harsh Vardhan','Ritika Sen','Om Prakash','Anjali Das','Yash Malhotra'];
const suppliers = ['Apex Distributors','Metro Wholesale','Southern Traders','Prime Supply Co.','Reliable Imports','GreenBasket Supply','Cityline Products','Vertex Trading'];
const methods = ['UPI','CASH','CARD','BANK_TRANSFER'];
let seed = 93471;
const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pick = a => a[Math.floor(rand() * a.length)];
const int = (a,b) => Math.floor(rand()*(b-a+1))+a;
const round = n => Math.round(n*100)/100;
const products = [];
let pid = 1001;
Object.entries(categories).forEach(([category, subs]) => {
  for (let i=0; i<24; i++) {
    const subcategory = subs[i % subs.length];
    const cost = category === 'Electronics' ? int(600,42000) : category === 'Clothing' ? int(180,2400) : category === 'Hardware' ? int(120,6500) : category === 'Stationery' ? int(15,650) : int(20,1500);
    const price = round(cost * (1.18 + rand()*0.72));
    const stock = int(0,160);
    products.push({ id: pid, name: `${pick(brands)} ${subcategory} ${String(i+1).padStart(2,'0')}`, sku: `BZ-${category.slice(0,3).toUpperCase()}-${pid}`, category, subcategory, brand: pick(brands), supplier: pick(suppliers), costPrice: cost, sellingPrice: price, stockQuantity: stock, lowStockThreshold: int(8,20), unit: 'pcs', description: `${subcategory} product in ${category}` });
    pid++;
  }
});
const sales = [];
for (let i=0; i<600; i++) {
  const year = i < 300 ? 2025 : 2026;
  const month = i % 12;
  const day = int(1,28);
  const date = new Date(year, month, day, int(9,20), int(0,59));
  const count = int(1,3);
  const items = [];
  const used = new Set();
  for (let j=0; j<count; j++) {
    let p = pick(products); while (used.has(p.id)) p = pick(products); used.add(p.id);
    const quantity = int(1,5);
    items.push({ productId: p.id, quantity, price: p.sellingPrice, total: round(p.sellingPrice*quantity), product: { id:p.id, name:p.name, category:p.category, costPrice:p.costPrice } });
  }
  const subtotal = items.reduce((s,x)=>s+x.total,0);
  const discount = round(subtotal * (rand()*0.09));
  const total = round(subtotal-discount);
  const cost = items.reduce((s,x)=>s+x.product.costPrice*x.quantity,0);
  sales.push({ id:i+1, invoiceNumber:`DEMO-${year}-${String(i+1).padStart(4,'0')}`, customerName:pick(customers), customerPhone:`9${int(100000000,999999999)}`, saleDate:date.toISOString(), totalAmount:total, profit:round(total-cost), paymentMethod:pick(methods), status:rand()>.08?'COMPLETED':'PENDING', items });
}
const demoAlerts = products.filter(p=>p.stockQuantity===0 || p.stockQuantity<=p.lowStockThreshold).slice(0,32).map((p,i)=>({ id:i+1, type:p.stockQuantity===0?'OUT_OF_STOCK':'LOW_STOCK', title:p.stockQuantity===0?'Product out of stock':'Low stock warning', message:`${p.name} has ${p.stockQuantity} units remaining. Reorder threshold: ${p.lowStockThreshold}.`, severity:p.stockQuantity===0?'CRITICAL':'MEDIUM', isRead:i%3===0, createdAt:new Date(2026,11,Math.max(1,11-(i%10)),10+i%8).toISOString(), productId:p.id }));
export const DEMO_CATEGORIES = categories;
export const DEMO_PRODUCTS = products;
export const DEMO_SALES = sales.sort((a,b)=>new Date(b.saleDate)-new Date(a.saleDate));
export const DEMO_CUSTOMERS = customers;
export const DEMO_SUPPLIERS = suppliers;
export const DEMO_ALERTS = demoAlerts;
// The application always reads and writes business records through the backend.
export const isDemoMode = () => false;
export const setDemoMode = () => {}; 
