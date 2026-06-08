'use client';

import { useState, useContext } from 'react';
import { AppContext } from '../lib/store';
import { Icon, StatusBadge, Modal, ConfirmModal } from './ui';

/* helpers */
function initials(name) {
  const p = name.trim().split(' ');
  return p.length > 1 ? p[0][0] + p[p.length - 1][0] : name.slice(0, 2);
}
function fmtDate(d) {
  if (!d) return '—';
  const [y, m, day] = d.split('-');
  return `${day}/${m}/${y}`;
}

/* ── Customer Detail ───────────────────────────────────────── */
function CustomerDetail({ customerId, onBack }) {
  const { data, updateRecord, deleteRecord, updateData, addRecord } = useContext(AppContext);
  const [tab, setTab] = useState('products');
  const [editOpen, setEdit] = useState(false);
  const [delOpen, setDel] = useState(false);
  const [form, setForm] = useState({});
  const [linkOpen, setLink] = useState(false);
  const [linkForm, setLinkForm] = useState({ productId: '', productionDate: '' });
  const [delProdId, setDelProd] = useState(null);

  const cust = data.customers.find((c) => c.id === customerId);
  if (!cust) { onBack(); return null; }

  // Include productionDate from the join table
  const custProdLinks = data.customerProducts.filter((cp) => cp.customerId === customerId);
  const custProds = custProdLinks
    .map((cp) => ({ ...data.products.find((p) => p.id === cp.productId), productionDate: cp.productionDate }))
    .filter((p) => p.id);
  const custSamps = data.customerSamples.filter((cs) => cs.customerId === customerId).map((cs) => ({ ...cs, sample: data.samples.find((s) => s.id === cs.sampleId) })).filter((x) => x.sample);
  const catName = (id) => (data.categories.find((c) => c.id === id) || {}).name || '—';

  // Products not yet linked to this customer
  const unlinkedProds = data.products.filter((p) => !custProdLinks.find((cp) => cp.productId === p.id));

  function openEdit() { setForm({ fullName: cust.fullName, companyName: cust.companyName, phone: cust.phone, status: cust.status }); setEdit(true); }
  function saveEdit() {
    if (!form.fullName || !form.companyName || !form.phone) return;
    updateRecord('customers', cust.id, form);
    addRecord('activities', { type: 'customer', text: 'פרטי לקוח עודכנו', detail: form.fullName, time: 'עכשיו', icon: 'edit' });
    setEdit(false);
  }
  function doDelete() {
    deleteRecord('customers', cust.id);
    addRecord('activities', { type: 'customer', text: 'לקוח נמחק', detail: cust.fullName, time: 'עכשיו', icon: 'trash' });
    onBack();
  }

  function openLink() {
    setLinkForm({ productId: unlinkedProds[0]?.id || '', productionDate: new Date().toISOString().split('T')[0] });
    setLink(true);
  }
  function doLink() {
    if (!linkForm.productId) return;
    addRecord('customerProducts', { customerId, productId: Number(linkForm.productId), productionDate: linkForm.productionDate });
    const pName = (data.products.find((p) => p.id === Number(linkForm.productId)) || {}).name || '';
    addRecord('activities', { type: 'product', text: 'מוצר שויך ללקוח', detail: pName, time: 'עכשיו', icon: 'tag' });
    setLink(false);
  }
  function doUnlink(productId) {
    updateData('customerProducts', (prev) => prev.filter((cp) => !(cp.customerId === customerId && cp.productId === productId)));
    setDelProd(null);
  }

  const f = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const lf = (k, v) => setLinkForm((p) => ({ ...p, [k]: v }));

  return (
    <>
      <button className="back-btn" onClick={onBack}><Icon name="chevR" size={16} /> חזרה לרשימה</button>

      {/* Profile header */}
      <div className="cust-profile-hdr">
        <div className="cust-avatar-lg">{initials(cust.fullName)}</div>
        <div className="cust-info">
          <h2>{cust.fullName}</h2>
          <div className="company">{cust.companyName}</div>
          <div className="phone" dir="ltr">{cust.phone}</div>
        </div>
        <StatusBadge status={cust.status} type="customer" />
        <div className="cust-actions">
          <button className="btn btn-outline btn-sm" onClick={openEdit}><Icon name="edit" size={14} /> עריכה</button>
          <button className="btn btn-danger btn-sm" onClick={() => setDel(true)}><Icon name="trash" size={14} /> מחיקה</button>
        </div>
      </div>

      {/* Stat chips */}
      <div className="cust-stats-row">
        <div className="cust-stat-chip">
          <div style={{ width: 38, height: 38, borderRadius: 'var(--r-sm)', background: 'var(--rose-gold-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--rose-gold-dark)', flexShrink: 0 }}><Icon name="products" size={18} /></div>
          <div><div className="n">{custProds.length}</div><div className="l">מוצרים בשימוש</div></div>
        </div>
        <div className="cust-stat-chip">
          <div style={{ width: 38, height: 38, borderRadius: 'var(--r-sm)', background: 'var(--pending-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--pending-c)', flexShrink: 0 }}><Icon name="flask" size={18} /></div>
          <div><div className="n">{custSamps.length}</div><div className="l">דוגמאות שנשלחו</div></div>
        </div>
        <div className="cust-stat-chip">
          <div style={{ width: 38, height: 38, borderRadius: 'var(--r-sm)', background: 'var(--approved-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--approved-c)', flexShrink: 0 }}><Icon name="check" size={18} /></div>
          <div><div className="n">{custSamps.filter((x) => x.sample.feedbackStatus === 'אושר').length}</div><div className="l">דוגמאות שאושרו</div></div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 0 }}>
        <div className="tabs" style={{ marginBottom: 0, flex: 1 }}>
          <button className={`tab-btn${tab === 'products' ? ' on' : ''}`} onClick={() => setTab('products')}>מוצרים בשימוש</button>
          <button className={`tab-btn${tab === 'samples' ? ' on' : ''}`} onClick={() => setTab('samples')}>דוגמאות שנשלחו</button>
        </div>
        {tab === 'products' && (
          <button className="btn btn-primary btn-sm" style={{ marginBottom: 2, marginRight: 4 }} onClick={openLink}
            disabled={unlinkedProds.length === 0} title={unlinkedProds.length === 0 ? 'כל המוצרים כבר משויכים' : ''}>
            <Icon name="plus" size={14} /> שייך מוצר
          </button>
        )}
      </div>
      <div style={{ borderBottom: '2px solid var(--border-light)', marginBottom: 20 }}></div>

      {tab === 'products' && (
        custProds.length === 0
          ? <div className="empty-state">
              <Icon name="products" size={36} color="var(--text-muted)" />
              <p>אין מוצרים מקושרים ללקוח זה</p>
              <button className="btn btn-primary btn-sm" onClick={openLink} disabled={unlinkedProds.length === 0}>
                <Icon name="plus" size={14} /> שייך מוצר ראשון
              </button>
            </div>
          : <div className="prod-grid">
              {custProds.map((p) => (
                <div key={p.id} className="prod-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                    <div className="prod-card-name">{p.name}</div>
                    <button className="btn btn-danger btn-icon btn-sm" title="הסר שיוך" onClick={() => setDelProd(p.id)}
                      style={{ flexShrink: 0 }}>
                      <Icon name="trash" size={13} />
                    </button>
                  </div>
                  <div className="prod-card-meta">
                    <span className="badge badge-potent" style={{ fontSize: 11 }}>{catName(p.categoryId)}</span>
                    <span className="tag">{p.texture}</span>
                    <span className="tag">{p.packaging}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{p.batchNumber}</div>
                  {p.productionDate && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--rose-gold-dark)', fontWeight: 600, marginTop: 2 }}>
                      <Icon name="tag" size={11} color="var(--rose-gold)" />
                      תאריך ייצור: {fmtDate(p.productionDate)}
                    </div>
                  )}
                </div>
              ))}
            </div>
      )}

      {tab === 'samples' && (
        custSamps.length === 0
          ? <div className="empty-state"><Icon name="flask" size={36} color="var(--text-muted)" /><p>אין דוגמאות מקושרות ללקוח זה</p></div>
          : <div className="table-wrap">
              <table>
                <thead><tr><th>שם דוגמה</th><th>שם ייצור</th><th>שם לקוח</th><th>תאריך אספקה</th><th>סטטוס פידבק</th></tr></thead>
                <tbody>
                  {custSamps.map((cs) => (
                    <tr key={cs.sampleId}>
                      <td style={{ fontWeight: 600 }}>{cs.sample.name}</td>
                      <td>
                        {cs.sample.productionName
                          ? <span style={{ fontWeight: 800, fontSize: 12, color: 'var(--rose-gold-dark)', background: 'var(--rose-gold-lighter)', border: '1.5px solid var(--rose-gold-light)', borderRadius: 'var(--r-xs)', padding: '2px 8px' }}>{cs.sample.productionName}</span>
                          : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{cs.sample.clientName || '—'}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{fmtDate(cs.deliveryDate)}</td>
                      <td><StatusBadge status={cs.sample.feedbackStatus} type="feedback" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
      )}

      {/* Edit modal */}
      <Modal open={editOpen} onClose={() => setEdit(false)} title="עריכת לקוח"
        footer={<><button className="btn btn-primary" onClick={saveEdit}>שמור שינויים</button><button className="btn btn-ghost" onClick={() => setEdit(false)}>ביטול</button></>}>
        <div className="form-grid-2">
          <div className="form-group"><label className="form-label">שם מלא *</label><input className="form-input" value={form.fullName || ''} onChange={(e) => f('fullName', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">שם חברה *</label><input className="form-input" value={form.companyName || ''} onChange={(e) => f('companyName', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">טלפון *</label><input className="form-input" value={form.phone || ''} onChange={(e) => f('phone', e.target.value)} dir="ltr" style={{ textAlign: 'right' }} /></div>
          <div className="form-group"><label className="form-label">סטטוס</label>
            <select className="form-select" value={form.status || 'פעיל'} onChange={(e) => f('status', e.target.value)}>
              {['פעיל', 'רדום', 'פוטנציאלי'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </Modal>

      {/* Link product modal */}
      <Modal open={linkOpen} onClose={() => setLink(false)} title="שיוך מוצר ללקוח"
        footer={<><button className="btn btn-primary" onClick={doLink}>שייך מוצר</button><button className="btn btn-ghost" onClick={() => setLink(false)}>ביטול</button></>}>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>
          בחרי מוצר מהקטלוג ושייכי אותו ללקוח <strong style={{ color: 'var(--text-primary)' }}>{cust.fullName}</strong>
        </div>
        <div className="form-group">
          <label className="form-label">מוצר *</label>
          <select className="form-select" value={linkForm.productId} onChange={(e) => lf('productId', e.target.value)}>
            {unlinkedProds.length === 0
              ? <option value="">כל המוצרים כבר משויכים</option>
              : unlinkedProds.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)
            }
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">תאריך ייצור</label>
          <input className="form-input" type="date" value={linkForm.productionDate}
            onChange={(e) => lf('productionDate', e.target.value)} dir="ltr" style={{ textAlign: 'right' }} />
        </div>
      </Modal>

      {/* Confirm unlink */}
      <Modal open={!!delProdId} onClose={() => setDelProd(null)} title="הסרת שיוך מוצר"
        footer={<><button className="btn btn-danger" onClick={() => doUnlink(delProdId)}>הסר שיוך</button><button className="btn btn-ghost" onClick={() => setDelProd(null)}>ביטול</button></>}>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          האם להסיר את שיוך המוצר <strong style={{ color: 'var(--text-primary)' }}>
            "{(data.products.find((p) => p.id === delProdId) || {}).name || ''}"
          </strong> מהלקוח?<br />
          הנתונים על המוצר לא יימחקו מהמערכת.
        </p>
      </Modal>

      <ConfirmModal open={delOpen} onClose={() => setDel(false)} onConfirm={doDelete} name={cust.fullName} />
    </>
  );
}

/* ── Customer List ─────────────────────────────────────────── */
function CustomerList({ onSelect }) {
  const { data, addRecord, deleteRecord } = useContext(AppContext);
  const [q, setQ] = useState('');
  const [statusF, setStatusF] = useState('all');
  const [addOpen, setAddOpen] = useState(false);
  const [delTarget, setDelT] = useState(null);
  const [form, setForm] = useState({ fullName: '', companyName: '', phone: '', status: 'פוטנציאלי' });

  const filtered = data.customers.filter((c) => {
    const matchQ = !q || c.fullName.includes(q) || c.companyName.includes(q) || c.phone.includes(q);
    const matchS = statusF === 'all' || c.status === statusF;
    return matchQ && matchS;
  });

  const prodCount = (id) => data.customerProducts.filter((cp) => cp.customerId === id).length;
  const sampCount = (id) => data.customerSamples.filter((cs) => cs.customerId === id).length;
  const f = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  function doAdd() {
    if (!form.fullName || !form.companyName || !form.phone) return;
    addRecord('customers', { ...form });
    addRecord('activities', { type: 'customer', text: 'לקוח חדש נוסף', detail: form.fullName, time: 'עכשיו', icon: 'user' });
    setForm({ fullName: '', companyName: '', phone: '', status: 'פוטנציאלי' });
    setAddOpen(false);
  }
  function doDelete() {
    if (!delTarget) return;
    deleteRecord('customers', delTarget.id);
    addRecord('activities', { type: 'customer', text: 'לקוח נמחק', detail: delTarget.fullName, time: 'עכשיו', icon: 'trash' });
    setDelT(null);
  }

  return (
    <>
      <div className="page-hdr">
        <div><h1>לקוחות</h1><p>{data.customers.length} לקוחות במערכת</p></div>
        <button className="btn btn-primary" onClick={() => setAddOpen(true)}><Icon name="plus" size={16} /> הוסף לקוח</button>
      </div>

      <div className="table-wrap">
        <div className="table-toolbar">
          <div className="search-box">
            <input placeholder="חיפוש לקוח..." value={q} onChange={(e) => setQ(e.target.value)} />
            <Icon name="search" size={15} />
          </div>
          <div className="filter-pills">
            {[['all', 'הכל'], ['פעיל', 'פעיל'], ['רדום', 'רדום'], ['פוטנציאלי', 'פוטנציאלי']].map(([v, l]) => (
              <button key={v} className={`fpill${statusF === v ? ' on' : ''}`} onClick={() => setStatusF(v)}>{l}</button>
            ))}
          </div>
        </div>

        {filtered.length === 0
          ? <div className="empty-state"><Icon name="customers" size={36} color="var(--text-muted)" /><p>לא נמצאו לקוחות</p></div>
          : <table>
              <thead><tr><th>שם מלא</th><th>שם חברה</th><th>טלפון</th><th>סטטוס</th><th>מוצרים</th><th>דוגמאות</th><th></th></tr></thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} onClick={() => onSelect(c.id)}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '9999px', background: 'var(--rose-gold-light)', color: 'var(--rose-gold-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{initials(c.fullName)}</div>
                        <span style={{ fontWeight: 600 }}>{c.fullName}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{c.companyName}</td>
                    <td><span dir="ltr">{c.phone}</span></td>
                    <td><StatusBadge status={c.status} type="customer" /></td>
                    <td><span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{prodCount(c.id)}</span></td>
                    <td><span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{sampCount(c.id)}</span></td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-ghost btn-icon" title="פרופיל" onClick={() => onSelect(c.id)}><Icon name="eye" size={14} /></button>
                        <button className="btn btn-danger btn-icon" title="מחיקה" onClick={() => setDelT(c)}><Icon name="trash" size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        }
      </div>

      {/* Add modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="הוספת לקוח חדש"
        footer={<><button className="btn btn-primary" onClick={doAdd}>הוסף לקוח</button><button className="btn btn-ghost" onClick={() => setAddOpen(false)}>ביטול</button></>}>
        <div className="form-grid-2">
          <div className="form-group"><label className="form-label">שם מלא *</label><input className="form-input" placeholder="שם ומשפחה" value={form.fullName} onChange={(e) => f('fullName', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">שם חברה *</label><input className="form-input" placeholder="שם העסק" value={form.companyName} onChange={(e) => f('companyName', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">טלפון *</label><input className="form-input" placeholder="05X-XXXXXXX" value={form.phone} onChange={(e) => f('phone', e.target.value)} dir="ltr" style={{ textAlign: 'right' }} /></div>
          <div className="form-group"><label className="form-label">סטטוס</label>
            <select className="form-select" value={form.status} onChange={(e) => f('status', e.target.value)}>
              {['פעיל', 'רדום', 'פוטנציאלי'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </Modal>

      {delTarget && (
        <ConfirmModal open={!!delTarget} onClose={() => setDelT(null)} onConfirm={doDelete} name={delTarget?.fullName || ''} />
      )}
    </>
  );
}

/* ── Page Router ────────────────────────────────────────────── */
export default function CustomersPage() {
  const { nav, navigate } = useContext(AppContext);
  const customerId = nav?.params?.customerId || null;
  const isDetail = nav?.subpage === 'detail' && customerId;

  if (isDetail) {
    return <CustomerDetail customerId={customerId} onBack={() => navigate('customers', 'list', null)} />;
  }
  return <CustomerList onSelect={(id) => navigate('customers', 'detail', { customerId: id })} />;
}
