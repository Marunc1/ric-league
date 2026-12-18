import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { CITY_REGION_MAP } from '../cityRegions';
import { useI18n } from '../I18n';

export default function Cities() {
  const { t } = useI18n();
  const [regions, setRegions] = useState([]);
  const [cafes, setCafes] = useState([]);

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const nextRegions = await api.regions();
        if (cancel) return;
        setRegions(nextRegions);
        const nextCafes = await api.cafes.list();
        if (!cancel) setCafes(nextCafes);
      } catch { /* empty lists stay on screen */ }
    })();
    return () => { cancel = true; };
  }, []);

  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">{t('cities.eyebrow')}</p>
        <h1 className="page-title">{t('cities.title')}</h1>
        <p className="page-subtitle">{t('cities.sub')}</p>
      </header>

      <div className="panel-grid cols-2">
        {regions.map(r => {
          const cities = CITY_REGION_MAP[r.name] || JSON.parse(r.cities);
          const regionCafes = cafes.filter(c => c.region_id === r.id);
          return (
            <article key={r.id} className="card card-pad-lg region-card" data-region={r.name}>
              <div className="region-head">
                <h2>{t('region.' + r.name)}</h2>
                <span className="badge badge-muted">{t('cities.count', { n: regionCafes.length })}</span>
              </div>
              <ul className="city-grid">
                {cities.map(city => {
                  const count = regionCafes.filter(c => norm(c.city) === norm(city)).length;
                  return (
                    <li key={city}>
                      <span>{city}</span>
                      {count > 0 ? (
                        <small>{t(count === 1 ? 'cities.venue' : 'cities.venues', { n: count })}</small>
                      ) : (
                        <small>—</small>
                      )}
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>

      <section className="card" style={{ marginTop: '1.5rem' }}>
        <div className="stat-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="stat stat-gold">
            <div className="stat-value">8</div>
            <div className="stat-label">{t('cities.advance')}</div>
            <p className="muted" style={{ marginTop: '0.25rem', fontSize: '0.85rem' }}>{t('cities.advanceSub')}</p>
          </div>
          <div className="stat stat-cyan">
            <div className="stat-value">1</div>
            <div className="stat-label">{t('cities.champion')}</div>
            <p className="muted" style={{ marginTop: '0.25rem', fontSize: '0.85rem' }}>Timișoara</p>
          </div>
        </div>
      </section>

      <div className="mt-md">
        <Link to="/cafe/register" className="btn btn-primary">{t('cities.register')}</Link>
      </div>
    </div>
  );
}
