import React, { useState } from 'react';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from 'components/common/Modal';
import ProductThumb from 'components/common/ProductThumb';
import { moneyExact, paymentLabel, shortDate } from 'utils/business';
import { downloadInvoice } from 'utils/pdf';

export default function InvoiceModal({ sale, onClose }) {
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    try {
      await downloadInvoice(sale);
    } catch {
      toast.error('Could not create the PDF');
    }
    setBusy(false);
  };

  const facts = [
    ['Customer', sale.customerName || 'Walk-in customer'], ['Phone', sale.customerPhone],
    ['Email', sale.customerEmail], ['Date', shortDate(sale.saleDate)],
    ['Payment', paymentLabel(sale.paymentMethod)], ['Billed by', sale.createdBy?.username]
  ].filter(([, value]) => value);

  return (
    <Modal title={sale.invoiceNumber} onClose={onClose} width={680}>
      <dl className="facts">
        {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <div className="table-container cart">
        <table>
          <thead><tr><th>Product</th><th>Qty</th><th className="align-right">Price</th><th className="align-right">Total</th></tr></thead>
          <tbody>
            {(sale.items || []).map(i => (
              <tr key={i.id}>
                <td>
                  <div className="with-thumb">
                    <ProductThumb product={i.product || {}} size={36} />
                    <div><b>{i.product?.name || 'Product'}</b><small className="muted block">{i.product?.sku}</small></div>
                  </div>
                </td>
                <td>{i.quantity}</td>
                <td className="align-right">{moneyExact(i.unitPrice)}</td>
                <td className="align-right amount-cell">{moneyExact(i.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="bill">
        <div><dt>Subtotal</dt><dd>{moneyExact(sale.subtotal)}</dd></div>
        {Number(sale.discountAmount) > 0 && (
          <div><dt>Discount{Number(sale.discountPercent) > 0 && ` (${Number(sale.discountPercent)}%)`}</dt>
            <dd className="loss-cell">-{moneyExact(sale.discountAmount)}</dd></div>
        )}
        {Number(sale.taxAmount) > 0 && <div><dt>GST ({Number(sale.taxPercent)}%)</dt><dd>{moneyExact(sale.taxAmount)}</dd></div>}
        <div className="grand"><dt>Total</dt><dd>{moneyExact(sale.totalAmount)}</dd></div>
      </dl>
      {sale.notes && <p className="note"><b>Note:</b> {sale.notes}</p>}
      <div className="modal-actions">
        <button className="btn btn-outline" onClick={onClose}>Close</button>
        <button className="btn btn-primary" onClick={download} disabled={busy}>
          <Download size={16} /> {busy ? 'Preparing...' : 'Download invoice'}
        </button>
      </div>
    </Modal>
  );
}
