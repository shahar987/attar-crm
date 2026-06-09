'use client';

import { useState, useContext } from 'react';
import { AppContext } from '../lib/store';
import { Icon, Modal, ConfirmModal } from './ui';

const TEXTURES = ['אבקה', 'קרם', 'נוזלי-סמיך', 'נוזלי-דליל', 'נוזלי-בינוני', 'דחוס'];
const PACKAGINGS = ['בקבוק', 'מייקאפ', 'קונסילר', 'ליפגלוס', 'אודם סטיק', 'מעבדה', 'צנצנת'];

const CAT_COLORS = [
  'var(--potent-bg)', 'var(--rose-gold-light)', 'var(--approved-bg)',
  'var(--pending-bg)', 'var(--lab-bg)',
];
const CAT_TEXT = [
  'var(--potent-c)', 'var(--rose-gold-dark)', 'var(--approved-c)',
  'var(--pending-c)', 'var(--lab-c)',
];

export default function ProductsPage() {
  const { data, addRecord, updateRecord, deleteRecord } = useContext(AppContext);

  const [q, setQ] = useState('');
  const [catF, setCatF] = useState('all');
  const [editTarget, setEdit] = useState(null);
  const [addOpen, setAdd] = useState(false);
  const [delTarget, setDel] = useState(null);
  const [form, setForm] = useState({});

  const catName = (id) => (data.categories.find((c) => c.id === id) || {}).name || '—';
  const shadeName = (id) => (data.shades.find((s) => s.id === id) || {}).name || '—';
  const matName = (id) => (data.materialNames.find((m) => m.id === id) || {}).name || '—';
  const catIdx = (id) => data.categories.findIndex((c) => c.id === id);
  const f = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const emptyForm = () => ({ name: '', productionName: '', clientName: '', batchNumber: '', categoryId: data.categories[0]?.id || 1, shadeId: data.shades[0]?.id || 1, materialNameId: data.materialNames[0]?.id || 1, texture: TEXTURES[0], packaging: PACKAGINGS[0], notes: '' });

  const filtered = data.products.filter((p) => {
    const matchQ = !q || p.name.includes(q) || (p.batchNumber || '').includes(q) || (p.productionName || '').includes(q) || (p.clientName || '').includes(q);
    const matchC = catF === 'all' || p.categoryId === Number(catF);
    return matchQ && matchC;
  });

  function openEdit(p) { setForm({ name: p.name, productionName: p.productionName || '', clientName: p.clientName || '', batchNumber: p.batchNumber, categoryId: p.categoryId, shadeId: p.shadeId, materialNameId: p.materialNameId, texture: p.texture, packaging: p.packaging, notes: p.notes }); setEdit(p); }
  function openAdd() { setForm(emptyForm()); setAdd(true); }

  function saveEdit() {
    if (!form.name) return;
    updateRecord('products', editTarget.id, form);
    addRecord('activities', { type: 'product', text: 'מוצר עודכן', detail: form.name, time: 'עכשיו', icon: 'tag' });
    setEdit(null);
  }
  function doAdd() {
    if (!form.name) return;
    addRecord('products', { ...form });
    addRecord('activities', { type: 'product', text: 'מוצר חדש נוסף', detail: form.name, time: 'עכשיו', icon: 'tag' });
    setAdd(false);
  }
  function doDuplicate(p) {
    const copy = { name: `${p.name} (עותק)`, productionName: p.productionName || '', clientName: p.clientName || '', batchNumber: p.batchNumber, categoryId: p.categoryId, shadeId: p.shadeId, materialNameId: p.materialNameId, texture: p.texture, packaging: p.packaging, notes: p.notes };
    addRecord('products', copy);
    addRecord('activities', { type: 'product', text: 'מוצר שוכפל', detail: copy.name, time: 'עכשיו', icon: 'tag' });
  }
  function doDelete() {
    if (!delTarget) return;
    deleteRecord('products', delTarget.id);
    setDel(null);
  }

  // Render helper (NOT a nested component) — called as a function so React
  // keeps the same DOM nodes across keystrokes and inputs don't lose focus.
  function productFields() {
    return (
      <>
        <div className="form-grid-2">
          <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">שם מוצר *</label><input className="form-input" placeholder="שם המוצר" value={form.name || ''} onChange={(e) => f('name', e.target.value)} /></div>
          <div className="form-group" style={{ gridColumn: '1/-1' }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--rose-gold)', display: 'inline-block', flexShrink: 0 }}></span>
              שם ייצור
            </label>
            <input className="form-input" placeholder="קוד ייצור פנימי (למשל LIP-VLV-001)" value={form.productionName || ''} onChange={(e) => f('productionName', e.target.value)} dir="ltr" style={{ textAlign: 'right', fontFamily: 'monospace', letterSpacing: '.04em' }} />
          </div>
          <div className="form-group"><label className="form-label">שם לקוח</label><input className="form-input" placeholder="שם המוצר אצל הלקוח" value={form.clientName || ''} onChange={(e) => f('clientName', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">מספר אצווה</label><input className="form-input" placeholder="BTH-2024-XXX" value={form.batchNumber || ''} onChange={(e) => f('batchNumber', e.target.value)} dir="ltr" style={{ textAlign: 'right' }} /></div>
          <div className="form-group"><label className="form-label">קטגוריה</label>
            <select className="form-select" value={form.categoryId || ''} onChange={(e) => f('categoryId', Number(e.target.value))}>
              {data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></div>
          <div className="form-group"><label className="form-label">גוון</label>
            <select className="form-select" value={form.shadeId || ''} onChange={(e) => f('shadeId', Number(e.target.value))}>
              {data.shades.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select></div>
          <div className="form-group"><label className="form-label">שם חומר</label>
            <select className="form-select" value={form.materialNameId || ''} onChange={(e) => f('materialNameId', Number(e.target.value))}>
              {data.materialNames.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select></div>
          <div className="form-group"><label className="form-label">מרקם</label>
            <select className="form-select" value={form.texture || TEXTURES[0]} onChange={(e) => f('texture', e.target.value)}>
              {TEXTURES.map((t) => <option key={t}>{t}</option>)}
            </select></div>
          <div className="form-group"><label className="form-label">אריזה</label>
            <select className="form-select" value={form.packaging || PACKAGINGS[0]} onChange={(e) => f('packaging', e.target.value)}>
              {PACKAGINGS.map((p) => <option key={p}>{p}</option>)}
            </select></div>
        </div>
        <div className="form-group"><label className="form-label">הערות</label>
          <textarea className="form-textarea" placeholder="הערות נוספות על הנוסחה..." value={form.notes || ''} onChange={(e) => f('notes', e.target.value)} /></div>
      </>
    );
  }

  return (
    <>
      <div className="page-hdr">
        <div><h1>קטלוג מוצרים</h1><p>{data.products.length} מוצרים בקטלוג</p></div>
        <button className="btn btn-primary" onClick={openAdd}><Icon name="plus" size={16} /> הוסף מוצר</button>
      </div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="search-box" style={{ maxWidth: 280 }}>
          <input placeholder="חיפוש מוצר..." value={q} onChange={(e) => setQ(e.target.value)} />
          <Icon name="search" size={15} />
        </div>
        <div className="filter-pills">
          <button className={`fpill${catF === 'all' ? ' on' : ''}`} onClick={() => setCatF('all')}>הכל</button>
          {data.categories.map((c) => (
            <button key={c.id} className={`fpill${catF === String(c.id) ? ' on' : ''}`} onClick={() => setCatF(String(c.id))}>{c.name}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0
        ? <div className="empty-state"><Icon name="products" size={36} color="var(--text-muted)" /><p>לא נמצאו מוצרים</p></div>
        : <div className="prod-grid">
            {filtered.map((p) => {
              const idx = catIdx(p.categoryId) % CAT_COLORS.length;
              const usersCount = data.customerProducts.filter((cp) => cp.productId === p.id).length;
              return (
                <div key={p.id} className="prod-card">
                  {/* שם ייצור — meaty, prominent */}
                  {p.productionName && (
                    <div style={{ background: 'var(--rose-gold-lighter)', border: '1.5px solid var(--rose-gold-light)', borderRadius: 'var(--r-sm)', padding: '7px 12px', marginBottom: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--rose-gold)', flexShrink: 0, display: 'inline-block' }}></span>
                        <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>שם ייצור</span>
                      </div>
                      <span style={{ fontWeight: 800, fontSize: 14, color: 'var(--rose-gold-dark)' }}>{p.productionName}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div className="prod-card-name">{p.name}</div>
                    <div style={{ width: 34, height: 34, borderRadius: 'var(--r-sm)', background: CAT_COLORS[idx], display: 'flex', alignItems: 'center', justifyContent: 'center', color: CAT_TEXT[idx], flexShrink: 0 }}>
                      <Icon name="products" size={16} />
                    </div>
                  </div>
                  {p.clientName && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-secondary)', marginTop: -4 }}>
                      <Icon name="user" size={12} color="var(--rose-gold)" />
                      <span style={{ fontWeight: 600 }}>{p.clientName}</span>
                    </div>
                  )}
                  <div className="prod-card-meta">
                    <span className="badge" style={{ background: CAT_COLORS[idx], color: CAT_TEXT[idx], fontSize: 11 }}>{catName(p.categoryId)}</span>
                    <span className="tag">{p.texture}</span>
                    <span className="tag">{p.packaging}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    <strong>חומר:</strong> {matName(p.materialNameId)} &nbsp;·&nbsp; <strong>גוון:</strong> {shadeName(p.shadeId)}
                  </div>
                  {p.notes && <div style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>{p.notes}</div>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{p.batchNumber}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600 }}>{usersCount} לקוחות</span>
                  </div>
                  <div className="prod-card-actions" onClick={(e) => e.stopPropagation()}>
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}><Icon name="edit" size={13} /> עריכה</button>
                    <button className="btn btn-outline btn-sm" title="שכפל מוצר" onClick={() => doDuplicate(p)} style={{ color: 'var(--potent-c)', borderColor: 'var(--potent-bg)' }}><Icon name="layers" size={13} /> שכפל</button>
                    <button className="btn btn-danger btn-sm" onClick={() => setDel(p)}><Icon name="trash" size={13} /></button>
                  </div>
                </div>
              );
            })}
          </div>
      }

      <Modal open={!!editTarget} onClose={() => setEdit(null)} title="עריכת מוצר"
        footer={<><button className="btn btn-primary" onClick={saveEdit}>שמור שינויים</button><button className="btn btn-ghost" onClick={() => setEdit(null)}>ביטול</button></>}>
        {productFields()}
      </Modal>
      <Modal open={addOpen} onClose={() => setAdd(false)} title="הוספת מוצר חדש"
        footer={<><button className="btn btn-primary" onClick={doAdd}>הוסף מוצר</button><button className="btn btn-ghost" onClick={() => setAdd(false)}>ביטול</button></>}>
        {productFields()}
      </Modal>
      <ConfirmModal open={!!delTarget} onClose={() => setDel(null)} onConfirm={doDelete} name={delTarget?.name || ''} />
    </>
  );
}
