'use client';

import { useEffect } from 'react';

/* ── Icon system ─────────────────────────────────────────── */
export const ICONS = {
  dashboard: 'M3 3h7v7H3z|M14 3h7v7h-7z|M14 14h7v7h-7z|M3 14h7v7H3z',
  customers: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2|M23 21v-2a4 4 0 0 0-3-3.87|M16 3.13a4 4 0 0 1 0 7.75',
  samples: 'M9 3h6|M5 21h14a2 2 0 0 0 1.84-2.75L15 9V4H9v5L3.16 18.25A2 2 0 0 0 5 21z',
  products: 'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z|M7 7h.01',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z|M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
  search: 'M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
  bell: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9|M13.73 21a2 2 0 0 1-3.46 0',
  chevR: 'M9 18l6-6-6-6',
  plus: 'M12 5v14|M5 12h14',
  edit: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7|M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z',
  trash: 'M3 6h18|M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z|M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  x: 'M18 6L6 18|M6 6l12 12',
  check: 'M20 6L9 17l-5-5',
  tag: 'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z|M7 7h.01',
  package: 'M12 2l9 4.5v9L12 20l-9-4.5v-9L12 2|M12 20v-9|M3 7.5l9 4.5 9-4.5',
  flask: 'M9 3h6|M5 21h14a2 2 0 0 0 1.84-2.75L15 9V3H9v6L3.16 18.25A2 2 0 0 0 5 21z',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2|M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  chevL: 'M15 18l-6-6 6-6',
  activity: 'M22 12h-4l-3 9L9 3l-3 9H2',
  layers: 'M12 2L2 7l10 5 10-5-10-5z|M2 17l10 5 10-5|M2 12l10 5 10-5',
  menu: 'M3 12h18|M3 6h18|M3 18h18',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4|M16 17l5-5-5-5|M21 12H9',
};

export function Icon({ name, size = 18, color }) {
  const d = ICONS[name];
  if (!d) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color || 'currentColor'} strokeWidth="1.9"
      strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      {d.split('|').map((p, i) => <path key={i} d={p} />)}
    </svg>
  );
}

/* ── Status Badge ─────────────────────────────────────────── */
export function StatusBadge({ status, type }) {
  const map = {
    customer: { 'פעיל': 'badge-active', 'רדום': 'badge-dormant', 'פוטנציאלי': 'badge-potent' },
    feedback: { 'ממתין לפידבק': 'badge-pending', 'אושר': 'badge-approved', 'נדחה': 'badge-rejected', 'דורש תיקון מעבדה': 'badge-lab' },
  };
  const cls = map[type]?.[status] || '';
  return <span className={`badge ${cls}`}>{status}</span>;
}

/* ── Modal ────────────────────────────────────────────────── */
export function Modal({ open, onClose, title, children, footer }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    if (open) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal-hdr">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}><Icon name="x" size={16} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

/* ── Confirm Delete Modal ─────────────────────────────────── */
export function ConfirmModal({ open, onClose, onConfirm, name }) {
  return (
    <Modal open={open} onClose={onClose} title="אישור מחיקה"
      footer={
        <>
          <button className="btn btn-danger" onClick={onConfirm}>מחק לצמיתות</button>
          <button className="btn btn-ghost" onClick={onClose}>ביטול</button>
        </>
      }>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
        האם למחוק את <strong style={{ color: 'var(--text-primary)' }}>"{name}"</strong>?<br />פעולה זו אינה ניתנת לביטול.
      </p>
    </Modal>
  );
}
