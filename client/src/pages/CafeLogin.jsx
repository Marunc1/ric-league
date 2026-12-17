import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../App';
import { useI18n } from '../I18n';

export default function CafeLogin() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { const d = await api.auth.cafeLogin(email, password); login({ ...d, role: 'cafe' }); navigate('/cafe/dashboard'); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="auth-shell rise">
      <div className="card card-pad-lg">
        <p className="eyebrow center">{t('auth.partner')}</p>
        <h1>{t('auth.cafeTitle')}</h1>
        <p className="auth-lead">{t('auth.cafeLead')}</p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="cafe-email">{t('auth.email')}</label>
            <input id="cafe-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="input" required />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="cafe-password">{t('auth.password')}</label>
            <input id="cafe-password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="input" required />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary">{loading ? t('auth.connecting') : t('auth.login')}</button>
        </form>
        <p className="center secondary mt-md">{t('auth.noAccount')} <Link to="/cafe/register" className="text-link">{t('auth.registerLink')}</Link></p>
      </div>
    </div>
  );
}
