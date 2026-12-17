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
    <div className="max-w-md mx-auto mt-12 animate-slide-up">
      <div className="bg-ric-card border border-ric-border rounded-xl p-8">
        <h1 className="text-2xl font-bold text-center mb-6">Cafe Login</h1>
        {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg p-3 mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="block text-sm text-gray-400 mb-1">Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-ric-bg border border-ric-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-ric-gold" required /></div>
          <div><label className="block text-sm text-gray-400 mb-1">Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-ric-bg border border-ric-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-ric-gold" required /></div>
          <button type="submit" disabled={loading} className="w-full py-3 bg-gradient-to-r from-ric-gold to-ric-darkGold text-black font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50">{loading ? 'Connecting...' : 'Login'}</button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">No account? <Link to="/cafe/register" className="text-ric-gold hover:underline">Register your cafe</Link></p>
      </div>
    </div>
  );
}
