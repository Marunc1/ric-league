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

  return (
    <div className="auth-shell rise" style={{ maxWidth: '40rem' }}>
      <div className="card card-pad-lg">
        <p className="eyebrow center">Join the circuit</p>
        <h1>Register Your Cafe</h1>
        <p className="auth-lead">Join the Romanian Internet Cafe League</p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="reg-name">Cafe Name *</label>
            <input id="reg-name" type="text" value={form.name} onChange={update('name')} className="input" required />
          </div>
          <div className="field" style={{ position: 'relative' }}>
            <label className="field-label" htmlFor="reg-city">City *</label>
            <input id="reg-city" type="text" value={form.city} onChange={e => handleCityChange(e.target.value)} placeholder="Type your city..." className="input" autoComplete="off" aria-autocomplete="list" aria-expanded={citySuggestions.length > 0} required />
            {citySuggestions.length > 0 && (
              <ul className="suggest" role="listbox" aria-label="Cities">
                {citySuggestions.map(c => (
                  <li key={c}><button type="button" role="option" onClick={() => selectCity(c)}>{c}</button></li>
                ))}
              </ul>
            )}
          </div>
          <div className="field">
            <span className="field-label" id="reg-region-label">Region</span>
            {detectedRegion ? (
              <div className="input region-name" aria-labelledby="reg-region-label" data-region={detectedRegion}>{detectedRegion}</div>
            ) : (
              <select id="reg-region" aria-labelledby="reg-region-label" value={form.region_id} onChange={update('region_id')} className="input select">
                <option value="">Type a city to auto-detect...</option>
                {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            )}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="reg-address">Address</label>
            <input id="reg-address" type="text" value={form.address} onChange={update('address')} className="input" />
          </div>
          <div className="form-row cols-3">
            <div className="field">
              <label className="field-label" htmlFor="reg-phone">Phone</label>
              <input id="reg-phone" type="tel" value={form.phone} onChange={update('phone')} className="input" />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="reg-email">Email *</label>
              <input id="reg-email" type="email" autoComplete="email" value={form.email} onChange={update('email')} className="input" required />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="reg-capacity">Capacity</label>
              <input id="reg-capacity" type="number" value={form.capacity} onChange={update('capacity')} className="input" min="5" />
            </div>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="reg-password">Password *</label>
            <input id="reg-password" type="password" autoComplete="new-password" value={form.password} onChange={update('password')} className="input" minLength="6" required />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary">{loading ? 'Registering...' : 'Register Cafe'}</button>
        </form>
        <p className="center secondary mt-md">Already registered? <Link to="/cafe/login" className="text-link">Login</Link></p>
      </div>
    </div>
  );
}
