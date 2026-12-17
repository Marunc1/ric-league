import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../App';

export default function CafeLogin() {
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
        <p className="eyebrow center">Partner venues</p>
        <h1>Cafe Login</h1>
        <p className="auth-lead">Manage your teams and roster.</p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="cafe-email">Email</label>
            <input id="cafe-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="input" required />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="cafe-password">Password</label>
            <input id="cafe-password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="input" required />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary">{loading ? 'Connecting...' : 'Login'}</button>
        </form>
        <p className="center secondary mt-md">No account? <Link to="/cafe/register" className="text-link">Register your cafe</Link></p>
      </div>
    </div>
  );
}
