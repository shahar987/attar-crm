'use client';

import { useState, useContext } from 'react';
import { AppContext } from '../lib/store';

export default function LoginPage() {
  const { signIn } = useContext(AppContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('נא למלא את כל השדות'); return; }
    setLoading(true);
    const err = await signIn(email, password);
    if (err) {
      setError('כתובת אימייל או סיסמה שגויים');
      setLoading(false);
    }
    // On success the auth state changes and the app re-renders automatically.
  }

  return (
    <div className="login-wrap">
      {/* Brand panel */}
      <div className="login-brand">
        <img src="/brand.jpg" alt="" className="login-brand-img" />
        <div className="login-brand-content">
          <img
            src="/logo.png"
            alt="A.Attar Cosmetics"
            style={{ width: 160, height: 160, borderRadius: '50%', objectFit: 'cover', boxShadow: '0 8px 36px oklch(0% 0 0/.45)', marginBottom: 16, display: 'block', marginLeft: 'auto', marginRight: 'auto' }}
          />
          <p className="login-tagline">
            מערכת ניהול לקוחות מקצועית<br />
            לניהול מוצרים, דוגמאות ולקוחות
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="login-form-panel">
        <h2>ברוכים הבאים</h2>
        <p>כניסה למערכת ניהול א.עטר קוסמטיקה</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">כתובת אימייל</label>
            <input
              className="form-input"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              dir="ltr"
              style={{ textAlign: 'right' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">סיסמה</label>
            <input
              className="form-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              dir="ltr"
              style={{ textAlign: 'right' }}
            />
          </div>

          {error && (
            <div style={{ padding: '10px 14px', background: 'var(--rejected-bg)', color: 'var(--rejected-c)', borderRadius: 'var(--r-sm)', fontSize: 13, fontWeight: 600 }}>
              {error}
            </div>
          )}

          <button className="login-submit" type="submit" disabled={loading}>
            {loading ? 'מתחבר...' : 'כניסה למערכת'}
          </button>
        </form>

        <div className="login-hint">
          <strong>כניסה מאובטחת</strong><br />
          השתמשי בפרטי המשתמש שנוצרו עבורך במערכת
        </div>
      </div>
    </div>
  );
}
