import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../App';
import { getRegionForCity, CITY_REGION_MAP } from '../cityRegions';

const ALL_CITIES = Object.values(CITY_REGION_MAP).flat();

export default function CafeRegister() {
  const [form, setForm] = useState({ name: '', city: '', region_id: '', address: '', phone: '', email: '', password: '', capacity: 30 });
  const [regions, setRegions] = useState([]);
  const [detectedRegion, setDetectedRegion] = useState('');
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { api.regions().then(setRegions).catch(() => {}); }, []);

  const handleCityChange = (value) => {
    setForm(p => ({ ...p, city: value }));
    const regionName = getRegionForCity(value);
    if (regionName) {
      setDetectedRegion(regionName);
      const region = regions.find(r => r.name === regionName);
      if (region) setForm(p => ({ ...p, city: value, region_id: region.id }));
    } else {
      setDetectedRegion('');
    }
    if (value.length > 0) {
      const norm = value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      setCitySuggestions(ALL_CITIES.filter(c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().startsWith(norm)).slice(0, 5));
    } else {
      setCitySuggestions([]);
    }
  };

  const selectCity = (city) => {
    setForm(p => ({ ...p, city }));
    setCitySuggestions([]);
    const regionName = getRegionForCity(city);
    if (regionName) {
      setDetectedRegion(regionName);
      const region = regions.find(r => r.name === regionName);
      if (region) setForm(p => ({ ...p, city, region_id: region.id }));
    }
  };

  const update = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { const d = await api.auth.cafeRegister(form); login({ ...d, role: 'cafe' }); navigate('/cafe/dashboard'); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const regionColors = { Nord: 'text-blue-400', Sud: 'text-red-400', Est: 'text-green-400', Vest: 'text-purple-400' };

  return (
    <div className="max-w-lg mx-auto mt-8 animate-slide-up">
      <div className="bg-ric-card border border-ric-border rounded-xl p-8">
        <h1 className="text-2xl font-bold text-center mb-2">Register Your Cafe</h1>
        <p className="text-center text-sm text-gray-500 mb-6">Join the Romanian Internet Cafe League</p>
        {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg p-3 mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="block text-sm text-gray-400 mb-1">Cafe Name *</label><input type="text" value={form.name} onChange={update('name')} className="w-full bg-ric-bg border border-ric-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-ric-gold" required /></div>
          <div className="relative">
            <label className="block text-sm text-gray-400 mb-1">City *</label>
            <input type="text" value={form.city} onChange={e => handleCityChange(e.target.value)} placeholder="Type your city..." className="w-full bg-ric-bg border border-ric-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-ric-gold" required />
            {citySuggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-ric-card border border-ric-border rounded-lg overflow-hidden shadow-lg">
                {citySuggestions.map(c => (
                  <button key={c} type="button" onClick={() => selectCity(c)} className="w-full text-left px-4 py-2 text-sm text-white hover:bg-ric-bg transition">{c}</button>
                ))}
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Region</label>
            {detectedRegion ? (
              <div className={`w-full bg-ric-bg border border-ric-border rounded-lg px-4 py-3 font-bold ${regionColors[detectedRegion] || 'text-white'}`}>
                {detectedRegion} ✓
              </div>
            ) : (
              <select value={form.region_id} onChange={update('region_id')} className="w-full bg-ric-bg border border-ric-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-ric-gold">
                <option value="">Type a city to auto-detect...</option>
                {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            )}
          </div>
          <div><label className="block text-sm text-gray-400 mb-1">Address</label><input type="text" value={form.address} onChange={update('address')} className="w-full bg-ric-bg border border-ric-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-ric-gold" /></div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm text-gray-400 mb-1">Phone</label><input type="tel" value={form.phone} onChange={update('phone')} className="w-full bg-ric-bg border border-ric-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-ric-gold" /></div>
            <div><label className="block text-sm text-gray-400 mb-1">Email *</label><input type="email" value={form.email} onChange={update('email')} className="w-full bg-ric-bg border border-ric-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-ric-gold" required /></div>
            <div><label className="block text-sm text-gray-400 mb-1">Capacity</label><input type="number" value={form.capacity} onChange={update('capacity')} className="w-full bg-ric-bg border border-ric-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-ric-gold" min="5" /></div>
          </div>
          <div><label className="block text-sm text-gray-400 mb-1">Password *</label><input type="password" value={form.password} onChange={update('password')} className="w-full bg-ric-bg border border-ric-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-ric-gold" minLength="6" required /></div>
          <button type="submit" disabled={loading} className="w-full py-3 bg-gradient-to-r from-ric-gold to-ric-darkGold text-black font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50">{loading ? 'Registering...' : 'Register Cafe'}</button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">Already registered? <Link to="/cafe/login" className="text-ric-gold hover:underline">Login</Link></p>
      </div>
    </div>
  );
}
