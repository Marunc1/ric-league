import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../App';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { const d = await api.auth.adminLogin(username, password); login({ ...d, role: 'admin' }); navigate('/admin'); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="auth-shell rise">
      <div className="card card-pad-lg">
        <p className="eyebrow center">Operations</p>
        <h1 className="gold">Admin Login</h1>
        <p className="auth-lead">Stages, scores, news, and tournament settings.</p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="admin-user">Username</label>
            <input id="admin-user" type="text" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} className="input" required />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="admin-password">Password</label>
            <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="input" required />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary">{loading ? 'Connecting...' : 'Admin Login'}</button>
        </form>
        <p className="center muted mt-md" style={{ fontSize: '0.85rem' }}>Default: admin / admin123</p>
      </div>
    </div>
  );
}
