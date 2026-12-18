import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../App';
import { useI18n } from '../I18n';

export default function AdminLogin() {
  const { t } = useI18n();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { const d = await api.auth.adminLogin(username.trim(), password); login({ ...d, role: 'admin' }); navigate('/admin'); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="auth-shell rise">
      <div className="card card-pad-lg">
        <p className="eyebrow center">{t('admin.ops')}</p>
        <h1 className="gold">{t('admin.title')}</h1>
        <p className="auth-lead">{t('admin.lead')}</p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="admin-user">{t('admin.user')}</label>
            <input id="admin-user" type="text" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} className="input" required />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="admin-password">{t('auth.password')}</label>
            <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="input" required />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary">{loading ? t('auth.connecting') : t('admin.submit')}</button>
        </form>
        <p className="center muted mt-md" style={{ fontSize: '0.85rem' }}>{t('admin.hint')}</p>
      </div>
    </div>
  );
}
