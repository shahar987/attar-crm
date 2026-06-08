'use client';

import { useState, useContext } from 'react';
import { AppContext } from '../lib/store';
import { Icon, StatusBadge, Modal, ConfirmModal } from './ui';

export default function SamplesPage() {
  const { data, addRecord, updateRecord, deleteRecord } = useContext(AppContext);

  const [q, setQ] = useState('');
  const [statusF, setStatusF] = useState('all');
  const [editTarget, setEdit] = useState(null);
  const [addOpen, setAdd] = useState(false);
  const [delTarget, setDel] = useState(null);
  const [form, setForm] = useState({});

  const STATUSES = ['ממתין לפידבק', 'אושר', 'נדחה', 'דורש תיקון מעבדה'];

  const prodName = (id) => (data.products.find((p) => p.id === id) || {}).name || '—';

  const filtered = data.samples.filter((s) => {
    const matchQ = !q || s.name.includes(q) || (s.batchNumber || '').includes(q) || prodName(s.productId).includes(q) || (s.productionName || '').includes(q) || (s.clientName || '').includes(q);
    const matchS = statusF === 'all' || s.feedbackStatus === statusF;
    return matchQ && matchS;
  });

  const f = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  function openEdit(s) { setForm({ name: s.name, productionName: s.productionName || '', clientName: s.clientName || '', batchNumber: s.batchNumber, productId: s.productId, feedbackStatus: s.feedbackStatus }); setEdit(s); }
  function openAdd() { setForm({ name: '', productionName: '', clientName: '', batchNumber: '', productId: data.products[0]?.id || '', feedbackStatus: 'ממתין לפידבק' }); setAdd(true); }

  function saveEdit() {
    if (!form.name) return;
    updateRecord('samples', editTarget.id, form);
    addRecord('activities', { type: 'sample', text: 'דוגמה עודכנה', detail: form.name, time: 'עכשיו', icon: 'edit' });
    setEdit(null);
  }
  function doAdd() {
    if (!form.name) return;
    addRecord('samples', { ...form });
    addRecord('activities', { type: 'sample', text: 'דוגמה חדשה נוספה', detail: form.name, time: 'עכשיו', icon: 'flask' });
    setAdd(false);
  }
  function doDelete() {
    if (!delTarget) return;
    deleteRecord('samples', delTarget.id);
    addRecord('activities', { type: 'sample', text: 'דוגמה נמחקה', detail: delTarget.name, time: 'עכשיו', icon: 'trash' });
    setDel(null);
  }
  function doDuplicate(s) {
    const copy = { name: `${s.name} (עותק)`, productionName: s.productionName || '', clientName: s.clientName || '', batchNumber: s.batchNumber, productId: s.productId, feedbackStatus: 'ממתין לפידבק' };
    addRecord('samples', copy);
    addRecord('activities', { type: 'sample', text: 'דוגמה שוכפלה', detail: copy.name, time: 'עכשיו', icon: 'flask' });
  }

  const statusCounts = STATUSES.reduce((acc, s) => ({ ...acc, [s]: data.samples.filter((x) => x.feedbackStatus === s).length }), {});

  return (
    <>
      <div className="page-hdr">
        <div><h1>ניהול דוגמאות</h1><p>{data.samples.length} דוגמאות במערכת</p></div>
        <button className="btn btn-primary" onClick={openAdd}><Icon name="plus" size={16} /> הוסף דוגמה</button>
      </div>

      {/* Status summary chips */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          ['ממתין לפידבק', 'badge-pending'],
          ['אושר', 'badge-approved'],
          ['נדחה', 'badge-rejected'],
          ['דורש תיקון מעבדה', 'badge-lab']].
          map(([s, cls]) =>
            <div key={s} className="card" style={{ padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', flex: '1 1 auto' }}
              onClick={() => setStatusF(statusF === s ? 'all' : s)}>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>{statusCounts[s] || 0}</div>
              <span className={`badge ${cls}`}>{s}</span>
            </div>
          )}
      </div>

      <div className="table-wrap">
        <div className="table-toolbar">
          <div className="search-box">
            <input placeholder="חיפוש דוגמה..." value={q} onChange={(e) => setQ(e.target.value)} />
            <Icon name="search" size={15} />
          </div>
          <div className="filter-pills">
            <button className={`fpill${statusF === 'all' ? ' on' : ''}`} onClick={() => setStatusF('all')}>הכל</button>
            {STATUSES.map((s) =>
              <button key={s} className={`fpill${statusF === s ? ' on' : ''}`} onClick={() => setStatusF(s)}>{s}</button>
            )}
          </div>
        </div>

        {filtered.length === 0 ?
          <div className="empty-state"><Icon name="flask" size={36} color="var(--text-muted)" /><p>לא נמצאו דוגמאות</p></div> :
          <table>
            <thead>
              <tr><th>שם דוגמה</th><th>שם ייצור</th><th>שם לקוח</th><th>מוצר קשור</th><th>סטטוס פידבק</th><th></th></tr>
            </thead>
            <tbody>
              {filtered.map((s) =>
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>
                    {s.name}
                    {s.productionName && <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--rose-gold-dark)', marginTop: 2 }}>{s.productionName}</div>}
                  </td>
                  <td>
                    {s.productionName
                      ? <span style={{ fontWeight: 800, fontSize: 13, color: 'var(--rose-gold-dark)', background: 'var(--rose-gold-lighter)', border: '1.5px solid var(--rose-gold-light)', borderRadius: 'var(--r-xs)', padding: '2px 8px' }}>{s.productionName}</span>
                      : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td style={{ fontSize: 13 }}>
                    {s.clientName
                      ? <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="user" size={12} color="var(--rose-gold)" />{s.clientName}</span>
                      : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{prodName(s.productId)}</td>
                  <td><StatusBadge status={s.feedbackStatus} type="feedback" /></td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-ghost btn-icon" title="עריכה" onClick={() => openEdit(s)}><Icon name="edit" size={14} /></button>
                      <button className="btn btn-icon" title="שכפל דוגמה" onClick={() => doDuplicate(s)} style={{ borderRadius: 'var(--r-xs)', border: '1.5px solid var(--potent-bg)', background: 'transparent', color: 'var(--potent-c)', width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="layers" size={14} /></button>
                      <button className="btn btn-danger btn-icon" title="מחיקה" onClick={() => setDel(s)}><Icon name="trash" size={14} /></button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        }
      </div>

      {/* Edit modal */}
      <Modal open={!!editTarget} onClose={() => setEdit(null)} title="עריכת דוגמה"
        footer={<><button className="btn btn-primary" onClick={saveEdit}>שמור שינויים</button><button className="btn btn-ghost" onClick={() => setEdit(null)}>ביטול</button></>}>
        <div className="form-group"><label className="form-label">שם דוגמה *</label>
          <input className="form-input" value={form.name || ''} onChange={(e) => f('name', e.target.value)} /></div>
        <div className="form-group"><label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--rose-gold)', display: 'inline-block' }}></span>שם ייצור</label>
          <input className="form-input" placeholder="SMP-XXX-000" value={form.productionName || ''} onChange={(e) => f('productionName', e.target.value)} /></div>
        <div className="form-group"><label className="form-label">שם דוגמה לקוח</label>
          <input className="form-input" placeholder="שם הדוגמה אצל הלקוח" value={form.clientName || ''} onChange={(e) => f('clientName', e.target.value)} /></div>
        <div className="form-group"><label className="form-label">מספר אצווה</label>
          <input className="form-input" value={form.batchNumber || ''} onChange={(e) => f('batchNumber', e.target.value)} dir="ltr" style={{ textAlign: 'right' }} /></div>
        <div className="form-group"><label className="form-label">מוצר קשור</label>
          <select className="form-select" value={form.productId || ''} onChange={(e) => f('productId', Number(e.target.value))}>
            {data.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select></div>
        <div className="form-group"><label className="form-label">סטטוס פידבק</label>
          <select className="form-select" value={form.feedbackStatus || 'ממתין לפידבק'} onChange={(e) => f('feedbackStatus', e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select></div>
      </Modal>

      {/* Add modal */}
      <Modal open={addOpen} onClose={() => setAdd(false)} title="הוספת דוגמה חדשה"
        footer={<><button className="btn btn-primary" onClick={doAdd}>הוסף דוגמה</button><button className="btn btn-ghost" onClick={() => setAdd(false)}>ביטול</button></>}>
        <div className="form-group"><label className="form-label">שם דוגמה *</label>
          <input className="form-input" placeholder="שם הדוגמה" value={form.name || ''} onChange={(e) => f('name', e.target.value)} /></div>
        <div className="form-group"><label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--rose-gold)', display: 'inline-block' }}></span>שם ייצור</label>
          <input className="form-input" placeholder="SMP-XXX-000" value={form.productionName || ''} onChange={(e) => f('productionName', e.target.value)} /></div>
        <div className="form-group"><label className="form-label">שם דוגמה לקוח</label>
          <input className="form-input" placeholder="שם הדוגמה אצל הלקוח" value={form.clientName || ''} onChange={(e) => f('clientName', e.target.value)} /></div>
        <div className="form-group"><label className="form-label">מספר אצווה</label>
          <input className="form-input" placeholder="SMP-2024-XXX" value={form.batchNumber || ''} onChange={(e) => f('batchNumber', e.target.value)} dir="ltr" style={{ textAlign: 'right' }} /></div>
        <div className="form-group"><label className="form-label">מוצר קשור</label>
          <select className="form-select" value={form.productId || ''} onChange={(e) => f('productId', Number(e.target.value))}>
            {data.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select></div>
        <div className="form-group"><label className="form-label">סטטוס פידבק</label>
          <select className="form-select" value={form.feedbackStatus || 'ממתין לפידבק'} onChange={(e) => f('feedbackStatus', e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select></div>
      </Modal>

      <ConfirmModal open={!!delTarget} onClose={() => setDel(null)} onConfirm={doDelete} name={delTarget?.name || ''} />
    </>
  );
}
