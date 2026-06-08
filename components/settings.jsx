'use client';

import { useState, useContext } from 'react';
import { AppContext } from '../lib/store';
import { Icon } from './ui';

function TaxonomyCard({ title, icon, colorVar, items, onAdd, onEdit, onDelete }) {
  const [newName, setNewName] = useState('');
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');

  function startEdit(item) { setEditId(item.id); setEditName(item.name); }
  function saveEdit(item) { if (editName.trim()) onEdit(item.id, editName.trim()); setEditId(null); }
  function handleAdd() { if (newName.trim()) { onAdd(newName.trim()); setNewName(''); } }

  return (
    <div className="card">
      <div className="card-hdr">
        <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 28, height: 28, borderRadius: 'var(--r-sm)', background: `var(--${colorVar}-bg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: `var(--${colorVar}-c)` }}>
            <Icon name={icon} size={14} />
          </span>
          {title}
        </span>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{items.length} פריטים</span>
      </div>
      <div className="card-body">
        <div className="taxo-list">
          {items.length === 0 && <div style={{ fontSize: 13, color: 'var(--text-muted)', padding: '8px 0', textAlign: 'center' }}>אין פריטים עדיין</div>}
          {items.map((item) => (
            <div key={item.id} className="taxo-item">
              {editId === item.id ? (
                <>
                  <input className="taxo-edit-input" value={editName} onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(item); if (e.key === 'Escape') setEditId(null); }}
                    autoFocus />
                  <button className="btn btn-primary btn-icon btn-sm" onClick={() => saveEdit(item)}><Icon name="check" size={13} /></button>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setEditId(null)}><Icon name="x" size={13} /></button>
                </>
              ) : (
                <>
                  <span className="taxo-item-name">{item.name}</span>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => startEdit(item)}><Icon name="edit" size={13} /></button>
                  <button className="btn btn-danger btn-icon btn-sm" onClick={() => onDelete(item.id)}><Icon name="trash" size={13} /></button>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="taxo-add">
          <input placeholder={`הוסף ${title}...`} value={newName} onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); }} />
          <button className="btn btn-primary btn-sm" onClick={handleAdd}><Icon name="plus" size={14} /></button>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { data, addRecord, updateRecord, deleteRecord } = useContext(AppContext);

  function addTaxo(key, name) { addRecord(key, { name }); }
  function editTaxo(key, id, name) { updateRecord(key, id, { name }); }
  function deleteTaxo(key, id) { deleteRecord(key, id); }

  return (
    <>
      <div className="page-hdr">
        <div>
          <h1>הגדרות מערכת</h1>
          <p>ניהול רשימות טקסונומיה וסיווגים דינמיים</p>
        </div>
      </div>

      {/* Info banner */}
      <div style={{ background: 'var(--rose-gold-lighter)', border: '1.5px solid var(--rose-gold-light)', borderRadius: 'var(--r)', padding: '14px 18px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
        <Icon name="settings" size={18} color="var(--rose-gold-dark)" />
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>ניהול רשימות טקסונומיה</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>ניתן להוסיף, לערוך ולמחוק פריטים מהרשימות הדינמיות. שינויים אלה ישפיעו על כל המוצרים במערכת.</div>
        </div>
      </div>

      <div className="settings-grid">
        <TaxonomyCard
          title="קטגוריות" icon="tag" colorVar="potent"
          items={data.categories}
          onAdd={(name) => addTaxo('categories', name)}
          onEdit={(id, name) => editTaxo('categories', id, name)}
          onDelete={(id) => deleteTaxo('categories', id)}
        />
        <TaxonomyCard
          title="גוונים" icon="layers" colorVar="pending"
          items={data.shades}
          onAdd={(name) => addTaxo('shades', name)}
          onEdit={(id, name) => editTaxo('shades', id, name)}
          onDelete={(id) => deleteTaxo('shades', id)}
        />
        <TaxonomyCard
          title="שמות חומרים" icon="flask" colorVar="lab"
          items={data.materialNames}
          onAdd={(name) => addTaxo('materialNames', name)}
          onEdit={(id, name) => editTaxo('materialNames', id, name)}
          onDelete={(id) => deleteTaxo('materialNames', id)}
        />
      </div>

      {/* System info */}
      <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
        {[
          ['קטגוריות', data.categories.length, 'tag', 'blue'],
          ['גוונים', data.shades.length, 'layers', 'amber'],
          ['שמות חומרים', data.materialNames.length, 'flask', 'green'],
          ['סה"כ מוצרים', data.products.length, 'products', 'rose'],
        ].map(([label, count, icon, color]) => (
          <div key={label} className="stat-card">
            <div className={`stat-icon ${color}`}><Icon name={icon} size={20} /></div>
            <div>
              <div className="stat-val">{count}</div>
              <div className="stat-lbl">{label}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
