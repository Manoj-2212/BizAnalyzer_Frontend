import { paymentLabel, shortDate } from './business';

// The built-in PDF fonts have no rupee sign.
const rs = (n) => `Rs. ${Number(n || 0).toLocaleString('en-IN', {
  minimumFractionDigits: 2, maximumFractionDigits: 2
})}`;

// Loaded on demand because the PDF library is large.
const loadPdf = async () => {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'), import('jspdf-autotable')
  ]);
  return { doc: new jsPDF(), autoTable };
};

const PURPLE = [79, 70, 229];

export async function downloadInvoice(sale) {
  const { doc, autoTable } = await loadPdf();
  doc.setFillColor(...PURPLE);
  doc.rect(0, 0, 210, 34, 'F');
  doc.setTextColor(255);
  doc.setFontSize(20);
  doc.text('BizAnalyzer', 14, 16);
  doc.setFontSize(10);
  doc.text('INVOICE', 14, 25);
  doc.text(String(sale.invoiceNumber), 196, 16, { align: 'right' });
  doc.text(shortDate(sale.saleDate), 196, 25, { align: 'right' });

  doc.setTextColor(40);
  const details = [
    `Billed to: ${sale.customerName || 'Walk-in customer'}`,
    sale.customerPhone && `Phone: ${sale.customerPhone}`,
    sale.customerEmail && `Email: ${sale.customerEmail}`,
    `Payment: ${paymentLabel(sale.paymentMethod)}`
  ].filter(Boolean);
  doc.text(details, 14, 46);

  autoTable(doc, {
    startY: 48 + details.length * 6,
    head: [['Item', 'Qty', 'Unit price', 'Total']],
    body: (sale.items || []).map(i => [
      i.product?.name || 'Product', i.quantity, rs(i.unitPrice), rs(i.lineTotal)
    ]),
    headStyles: { fillColor: PURPLE },
    columnStyles: { 1: { halign: 'center' }, 2: { halign: 'right' }, 3: { halign: 'right' } }
  });

  const bold = { fontStyle: 'bold', fontSize: 12 };
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 6,
    margin: { left: 116 },
    theme: 'plain',
    body: [
      ['Subtotal', rs(sale.subtotal)],
      ...(Number(sale.discountAmount) > 0 ? [['Discount', `- ${rs(sale.discountAmount)}`]] : []),
      ...(Number(sale.taxAmount) > 0 ? [[`GST (${Number(sale.taxPercent)}%)`, rs(sale.taxAmount)]] : []),
      [{ content: 'Grand total', styles: bold }, { content: rs(sale.totalAmount), styles: bold }]
    ],
    columnStyles: { 1: { halign: 'right' } }
  });
  if (sale.notes) {
    doc.text(doc.splitTextToSize(`Note: ${sale.notes}`, 180), 14, doc.lastAutoTable.finalY + 10);
  }
  doc.save(`${sale.invoiceNumber}.pdf`);
}

export async function downloadSalesReport(sales, subtitle) {
  const { doc, autoTable } = await loadPdf();
  doc.setFontSize(18);
  doc.text('BizAnalyzer sales report', 14, 18);
  doc.setFontSize(10);
  doc.text(subtitle, 14, 26);
  autoTable(doc, {
    startY: 32,
    head: [['Invoice', 'Customer', 'Date', 'Payment', 'Total']],
    body: sales.map(s => [
      s.invoiceNumber, s.customerName || 'Walk-in', shortDate(s.saleDate),
      paymentLabel(s.paymentMethod), rs(s.totalAmount)
    ]),
    foot: [['', '', '', 'Total', rs(sales.reduce((sum, s) => sum + Number(s.totalAmount), 0))]],
    showFoot: 'lastPage',
    headStyles: { fillColor: PURPLE },
    footStyles: { fillColor: PURPLE, halign: 'right' },
    columnStyles: { 4: { halign: 'right' } }
  });
  doc.save(`BizAnalyzer_sales_${new Date().toISOString().slice(0, 10)}.pdf`);
}
