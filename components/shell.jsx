'use client';

import { useContext, useEffect, useRef, useState } from 'react';
import { AppContext } from '../lib/store';
import { Icon, StatusBadge } from './ui';

/* ── Global Search ────────────────────────────────────────── */
function GlobalSearch() {
  const { data, navigate } = useContext(AppContext);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  function search(query) {
    if (!query.trim()) return null;
    const lq = query.toLowerCase();
    const prods = data.products.filter((p) => p.name.toLowerCase().includes(lq) || (p.batchNumber || '').toLowerCase().includes(lq) || (p.productionName || '').toLowerCase().includes(lq) || (p.clientName || '').toLowerCase().includes(lq));
    const custs = data.customers.filter((c) => c.fullName.toLowerCase().includes(lq) || c.companyName.toLowerCase().includes(lq) || c.phone.includes(lq));
    const samps = data.samples.filter((s) => s.name.toLowerCase().includes(lq) || (s.batchNumber || '').toLowerCase().includes(lq) || (s.productionName || '').toLowerCase().includes(lq) || (s.clientName || '').toLowerCase().includes(lq));
    const pids = new Set(prods.map((p) => p.id));
    const sids = new Set(samps.map((s) => s.id));
    const xcIds = new Set([
      ...data.customerProducts.filter((cp) => pids.has(cp.productId)).map((cp) => cp.customerId),
      ...data.customerSamples.filter((cs) => sids.has(cs.sampleId)).map((cs) => cs.customerId),
    ]);
    const xref = data.customers.filter((c) => xcIds.has(c.id) && !custs.find((x) => x.id === c.id));
    return { prods: prods.slice(0, 4), custs: custs.slice(0, 4), samps: samps.slice(0, 3), xref: xref.slice(0, 4) };
  }

  const res = q.length > 1 ? search(q) : null;
  const hasRes = res && (res.prods.length || res.custs.length || res.samps.length || res.xref.length);

  function goCustomer(id) { navigate('customers', 'detail', { customerId: id }); setQ(''); setOpen(false); }
  function goPage(page) { navigate(page); setQ(''); setOpen(false); }

  const catName = (id) => (data.categories.find((c) => c.id === id) || {}).name || '';

  return (
    <div className="hdr-search" ref={ref}>
      <input className="hdr-search-input" placeholder="חיפוש גלובלי — לקוח, מוצר, דוגמה..."
        value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)} />
      <span className="hdr-search-icon"><Icon name="search" size={16} /></span>

      {open && q.length > 1 &&
        <div className="search-drop">
          {!hasRes && <div className="sd-empty">לא נמצאו תוצאות עבור "{q}"</div>}

          {res?.custs.length > 0 &&
            <div>
              <div className="sd-section-title">לקוחות</div>
              {res.custs.map((c) =>
                <div key={c.id} className="sd-item" onClick={() => goCustomer(c.id)}>
                  <div className="sd-item-icon"><Icon name="user" size={14} /></div>
                  <div>
                    <div className="sd-name">{c.fullName}</div>
                    <div className="sd-sub">{c.companyName}</div>
                  </div>
                  <StatusBadge status={c.status} type="customer" />
                </div>
              )}
            </div>
          }

          {res?.prods.length > 0 &&
            <div>
              <div className="sd-section-title">מוצרים</div>
              {res.prods.map((p) =>
                <div key={p.id} className="sd-item" onClick={() => goPage('products')}>
                  <div className="sd-item-icon"><Icon name="tag" size={14} /></div>
                  <div>
                    <div className="sd-name">{p.name}</div>
                    {p.productionName && <div style={{ fontFamily: 'monospace', fontSize: 11, fontWeight: 700, color: 'var(--rose-gold-dark)', direction: 'ltr', textAlign: 'right' }}>{p.productionName}</div>}
                    <div className="sd-sub">{catName(p.categoryId)}{p.clientName ? ` · ${p.clientName}` : ''}</div>
                  </div>
                </div>
              )}
            </div>
          }

          {res?.samps.length > 0 &&
            <div>
              <div className="sd-section-title">דוגמאות</div>
              {res.samps.map((s) =>
                <div key={s.id} className="sd-item" onClick={() => goPage('samples')}>
                  <div className="sd-item-icon"><Icon name="flask" size={14} /></div>
                  <div>
                    <div className="sd-name">{s.name}</div>
                    {s.productionName && <div style={{ fontWeight: 700, fontSize: 11, color: 'var(--rose-gold-dark)' }}>{s.productionName}</div>}
                    <div className="sd-sub">{s.clientName || s.batchNumber}</div>
                  </div>
                  <StatusBadge status={s.feedbackStatus} type="feedback" />
                </div>
              )}
            </div>
          }

          {res?.xref.length > 0 &&
            <div>
              <div className="sd-section-title" style={{ color: 'var(--rose-gold-dark)' }}>לקוחות הקשורים למוצר / דוגמה</div>
              {res.xref.map((c) =>
                <div key={c.id} className="sd-item" onClick={() => goCustomer(c.id)}>
                  <div className="sd-item-icon" style={{ background: 'var(--rose-gold-light)', color: 'var(--rose-gold-dark)' }}><Icon name="layers" size={14} /></div>
                  <div>
                    <span className="sd-xref-tag">קישור</span>
                    <span className="sd-name">{c.fullName}</span>
                    <div className="sd-sub">{c.companyName}</div>
                  </div>
                  <StatusBadge status={c.status} type="customer" />
                </div>
              )}
            </div>
          }
        </div>
      }
    </div>
  );
}

/* ── Sidebar ──────────────────────────────────────────────── */
function Sidebar({ open, onClose }) {
  const { currentPage, navigate, signOut } = useContext(AppContext);
  const navItems = [
    { id: 'dashboard', label: 'לוח בקרה', icon: 'dashboard' },
    { id: 'customers', label: 'לקוחות', icon: 'customers' },
    { id: 'samples', label: 'דוגמאות', icon: 'samples' },
    { id: 'products', label: 'קטלוג מוצרים', icon: 'products' },
    { id: 'settings', label: 'הגדרות', icon: 'settings' },
  ];
  function go(id) { navigate(id); onClose(); }
  return (
    <>
      {open && <div className="sb-overlay" onClick={onClose} />}
      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="sb-logo" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '18px 14px 14px' }}>
          <img
            src="/logo.png"
            alt="A.Attar Cosmetics"
            style={{ width: 110, height: 110, borderRadius: '50%', objectFit: 'cover', display: 'block', boxShadow: '0 2px 12px oklch(0% 0 0/.35)' }} />
        </div>
        <nav className="sb-nav">
          <div className="sb-section">ניווט ראשי</div>
          {navItems.map((item) => (
            <div key={item.id}
              className={`nav-item${currentPage === item.id ? ' active' : ''}`}
              onClick={() => go(item.id)}>
              <Icon name={item.icon} size={17} />
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
        <div className="sb-bottom">
          <div className="sb-user">
            <div className="sb-avatar">יע</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="sb-user-name">יעלי עטר</div>
              <div className="sb-user-role">מנהלת מערכת</div>
            </div>
            <button className="sb-logout" title="יציאה" onClick={() => signOut()}>
              <Icon name="logout" size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

/* ── Header ───────────────────────────────────────────────── */
const PAGE_TITLES = { dashboard: 'לוח בקרה', customers: 'לקוחות', samples: 'דוגמאות', products: 'קטלוג מוצרים', settings: 'הגדרות' };

function Header({ onMenuClick }) {
  const { currentPage } = useContext(AppContext);
  return (
    <header className="header">
      <button className="hamburger" onClick={onMenuClick} aria-label="תפריט">
        <Icon name="menu" size={22} />
      </button>
      <span className="hdr-title">{PAGE_TITLES[currentPage] || ''}</span>
      <GlobalSearch />
      <div className="hdr-actions">
        <div className="hdr-user-chip">
          <div className="hdr-user-avatar">יע</div>
          <span className="hdr-user-name">יעלי</span>
        </div>
      </div>
    </header>
  );
}

/* ── Bottom Nav (mobile) ──────────────────────────────────── */
function BottomNav() {
  const { currentPage, navigate } = useContext(AppContext);
  const items = [
    { id: 'dashboard', label: 'בקרה', icon: 'dashboard' },
    { id: 'customers', label: 'לקוחות', icon: 'customers' },
    { id: 'samples', label: 'דוגמאות', icon: 'samples' },
    { id: 'products', label: 'מוצרים', icon: 'products' },
    { id: 'settings', label: 'הגדרות', icon: 'settings' },
  ];
  return (
    <nav className="mobile-bottom-nav">
      {items.map((item) => (
        <button key={item.id} className={`mbn-item${currentPage === item.id ? ' active' : ''}`} onClick={() => navigate(item.id)}>
          <Icon name={item.icon} size={20} />
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

/* ── App Layout ───────────────────────────────────────────── */
export function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="app-wrap">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-area">
        <Header onMenuClick={() => setSidebarOpen((o) => !o)} />
        <main className="page-content">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
