import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea, a[href]';

// Rendered into <body>, so page styles can never move it off-screen.
export default function Modal({ title, onClose, children, width = 560 }) {
  const box = useRef(null);
  const close = useRef(onClose);
  const titleId = useId();
  close.current = onClose;

  useEffect(() => {
    const opener = document.activeElement;
    (box.current.querySelector('[data-autofocus]') || box.current).focus();

    const onKey = (e) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab' || !box.current) return;
      const items = box.current.querySelectorAll(FOCUSABLE);
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === box.current)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      opener?.focus?.();
    };
  }, []);

  return createPortal(
    <div className="modal-overlay">
      <div ref={box} className="modal" role="dialog" aria-modal="true"
        aria-labelledby={titleId} tabIndex={-1} style={{ maxWidth: width }}>
        <div className="modal-header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

export function ConfirmModal({ title, message, confirmLabel, busy, onConfirm, onClose, children }) {
  return (
    <Modal title={title} onClose={onClose} width={440}>
      <p className="muted">{message}</p>
      {children}
      <div className="modal-actions">
        <button className="btn btn-outline" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
          {busy ? 'Please wait...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
