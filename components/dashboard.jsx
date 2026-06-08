'use client';

import { useContext } from 'react';
import { AppContext } from '../lib/store';
import { Icon, StatusBadge } from './ui';

export default function DashboardPage() {
  const { data, navigate } = useContext(AppContext);

  const activeCustomers = data.customers.filter((c) => c.status === 'פעיל').length;
  const pendingSamples = data.samples.filter((s) => s.feedbackStatus === 'ממתין לפידבק');

  function catName(id) { return (data.categories.find((c) => c.id === id) || {}).name || '—'; }
  function prodName(id) { return (data.products.find((p) => p.id === id) || {}).name || '—'; }

  const actIconMap = {
    user: 'user', check: 'check', tag: 'tag',
    package: 'package', edit: 'edit', flask: 'flask', trash: 'trash',
  };
  const actColor = { customer: 'var(--potent-c)', sample: 'var(--approved-c)', product: 'var(--rose-gold)' };

  return (
    <>
      {/* Stat cards */}
      <div className="stats-grid">
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('customers')}>
          <div className="stat-icon blue"><Icon name="customers" size={22} /></div>
          <div>
            <div className="stat-val">{data.customers.length}</div>
            <div className="stat-lbl">סה"כ לקוחות</div>
          </div>
        </div>
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('customers')}>
          <div className="stat-icon green"><Icon name="activity" size={22} /></div>
          <div>
            <div className="stat-val">{activeCustomers}</div>
            <div className="stat-lbl">לקוחות פעילים</div>
          </div>
        </div>
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('products')}>
          <div className="stat-icon rose"><Icon name="products" size={22} /></div>
          <div>
            <div className="stat-val">{data.products.length}</div>
            <div className="stat-lbl">מוצרים בקטלוג</div>
          </div>
        </div>
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('samples')}>
          <div className="stat-icon amber"><Icon name="flask" size={22} /></div>
          <div>
            <div className="stat-val">{pendingSamples.length}</div>
            <div className="stat-lbl">ממתינות לפידבק</div>
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="dash-grid">
        {/* Pending samples table */}
        <div className="card">
          <div className="card-hdr">
            <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="flask" size={16} color="var(--pending-c)" />
              דוגמאות ממתינות לפידבק
              <span className="badge badge-pending" style={{ fontSize: 11 }}>{pendingSamples.length}</span>
            </span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('samples')}>הצג הכל</button>
          </div>
          {pendingSamples.length === 0 ? (
            <div className="empty-state">
              <Icon name="check" size={32} color="var(--approved-c)" />
              <p>אין דוגמאות הממתינות לפידבק</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>שם דוגמה</th>
                    <th>שם לקוח</th>
                    <th>מוצר קשור</th>
                    <th>סטטוס</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingSamples.map((s) => (
                    <tr key={s.id} style={{ cursor: 'pointer' }} onClick={() => navigate('samples')}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{s.name}</div>
                        {s.productionName && (
                          <div style={{ marginTop: 3, display: 'inline-flex', alignItems: 'center', background: 'var(--rose-gold-lighter)', border: '1.5px solid var(--rose-gold-light)', borderRadius: 'var(--r-xs)', padding: '1px 7px', fontSize: 11, fontWeight: 700, color: 'var(--rose-gold-dark)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.productionName}</div>
                        )}
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{s.clientName || '—'}</td>
                      <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{prodName(s.productId)}</td>
                      <td><StatusBadge status={s.feedbackStatus} type="feedback" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Activity feed */}
        <div className="card">
          <div className="card-hdr">
            <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="activity" size={16} color="var(--rose-gold)" />
              פעילות אחרונה
            </span>
          </div>
          <div className="card-body" style={{ padding: '12px 20px' }}>
            {data.activities.map((act) => (
              <div key={act.id} className="act-item">
                <div className="act-icon" style={{ background: `oklch(from ${actColor[act.type] || 'var(--rose-gold)'} l c h / 0.15)`, color: actColor[act.type] || 'var(--rose-gold)' }}>
                  <Icon name={actIconMap[act.icon] || 'activity'} size={14} />
                </div>
                <div style={{ flex: 1 }}>
                  <div className="act-text">
                    {act.text} — <span className="act-detail">{act.detail}</span>
                  </div>
                  <div className="act-time">{act.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row: quick overview */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 20 }}>
        {/* Top products */}
        <div className="card">
          <div className="card-hdr">
            <span className="card-title">מוצרים מובילים</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('products')}>לקטלוג</button>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {data.products.slice(0, 5).map((p, i) => {
              const usageCount = data.customerProducts.filter((cp) => cp.productId === p.id).length;
              return (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 20px', borderBottom: i < 4 ? '1px solid var(--border-light)' : 'none' }}>
                  <div style={{ width: 26, height: 26, borderRadius: 'var(--r-sm)', background: 'var(--rose-gold-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: 'var(--rose-gold-dark)', flexShrink: 0 }}>
                    {i + 1}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{catName(p.categoryId)}</div>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, flexShrink: 0 }}>{usageCount} לקוחות</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Customer status breakdown */}
        <div className="card">
          <div className="card-hdr">
            <span className="card-title">פילוח סטטוס לקוחות</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('customers')}>לניהול</button>
          </div>
          <div className="card-body">
            {[['פעיל', 'badge-active', 'active-c'], ['רדום', 'badge-dormant', 'dormant-c'], ['פוטנציאלי', 'badge-potent', 'potent-c']].map(([status, cls, colorVar]) => {
              const count = data.customers.filter((c) => c.status === status).length;
              const pct = Math.round((count / data.customers.length) * 100) || 0;
              return (
                <div key={status} style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span className={`badge ${cls}`}>{status}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{count} לקוחות</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--beige)', borderRadius: 9999, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: `var(--${colorVar})`, borderRadius: 9999, transition: 'width .5s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
