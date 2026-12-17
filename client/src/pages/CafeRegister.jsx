import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../App';
import { getRegionForCity, CITY_REGION_MAP } from '../cityRegions';
import { useI18n } from '../I18n';
import { regionLabel } from '../i18n';

const ALL_CITIES = Object.values(CITY_REGION_MAP).flat();

export default function CafeRegister() {
  const { t, lang } = useI18n();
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
        <p className="eyebrow center">{t('auth.join')}</p>
        <h1>{t('auth.regTitle')}</h1>
        <p className="auth-lead">{t('auth.regLead')}</p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="reg-name">{t('auth.cafeName')}</label>
            <input id="reg-name" type="text" value={form.name} onChange={update('name')} className="input" required />
          </div>
          <div className="field" style={{ position: 'relative' }}>
            <label className="field-label" htmlFor="reg-city">{t('auth.city')}</label>
            <input id="reg-city" type="text" value={form.city} onChange={e => handleCityChange(e.target.value)} placeholder={t('auth.cityPh')} className="input" autoComplete="off" aria-autocomplete="list" aria-expanded={citySuggestions.length > 0} required />
            {citySuggestions.length > 0 && (
              <ul className="suggest" role="listbox" aria-label={t('auth.cities')}>
                {citySuggestions.map(c => (
                  <li key={c}><button type="button" role="option" onClick={() => selectCity(c)}>{c}</button></li>
                ))}
              </ul>
            )}
          </div>
          <div className="field">
            <span className="field-label" id="reg-region-label">{t('auth.region')}</span>
            {detectedRegion ? (
              <div className="input region-name" aria-labelledby="reg-region-label" data-region={detectedRegion}>{regionLabel(lang, detectedRegion)}</div>
            ) : (
              <select id="reg-region" aria-labelledby="reg-region-label" value={form.region_id} onChange={update('region_id')} className="input select">
                <option value="">{t('auth.regionPh')}</option>
                {regions.map(r => <option key={r.id} value={r.id}>{regionLabel(lang, r.name)}</option>)}
              </select>
            )}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="reg-address">{t('auth.address')}</label>
            <input id="reg-address" type="text" value={form.address} onChange={update('address')} className="input" />
          </div>
          <div className="form-row cols-3">
            <div className="field">
              <label className="field-label" htmlFor="reg-phone">{t('auth.phone')}</label>
              <input id="reg-phone" type="tel" value={form.phone} onChange={update('phone')} className="input" />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="reg-email">{t('auth.email')} *</label>
              <input id="reg-email" type="email" autoComplete="email" value={form.email} onChange={update('email')} className="input" required />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="reg-capacity">{t('auth.capacity')}</label>
              <input id="reg-capacity" type="number" value={form.capacity} onChange={update('capacity')} className="input" min="5" />
            </div>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="reg-password">{t('auth.password')} *</label>
            <input id="reg-password" type="password" autoComplete="new-password" value={form.password} onChange={update('password')} className="input" minLength="6" required />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary">{loading ? t('auth.registering') : t('auth.register')}</button>
        </form>
        <p className="center secondary mt-md">{t('auth.haveAccount')} <Link to="/cafe/login" className="text-link">{t('auth.login')}</Link></p>
      </div>
    </div>
  );
}
