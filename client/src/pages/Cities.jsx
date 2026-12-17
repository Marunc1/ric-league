import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { CITY_REGION_MAP } from '../cityRegions';

export default function Cities() {
  const [regions, setRegions] = useState([]);
  const [cafes, setCafes] = useState([]);

  useEffect(() => {
    api.regions().then(setRegions).catch(() => {});
    api.cafes.list().then(setCafes).catch(() => {});
  }, []);

  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">Four regions</p>
        <h1 className="page-title">Cities</h1>
        <p className="page-subtitle">&ldquo;Every City. One Champion.&rdquo; Top 2 teams from each region advance to the RIC League Finals.</p>
      </header>

      <div className="panel-grid cols-2">
        {regions.map(r => {
          const cities = CITY_REGION_MAP[r.name] || JSON.parse(r.cities);
          const regionCafes = cafes.filter(c => c.region_id === r.id);
          return (
            <article key={r.id} className="card card-pad-lg region-card" data-region={r.name}>
              <div className="region-head">
                <h2>{r.name}</h2>
                <span className="badge badge-muted">{regionCafes.length} cafe{regionCafes.length !== 1 ? 's' : ''}</span>
              </div>
              <ul className="city-grid">
                {cities.map(city => {
                  const count = regionCafes.filter(c => norm(c.city) === norm(city)).length;
                  return (
                    <li key={city}>
                      <span>{city}</span>
                      {count > 0 ? (
                        <small>{count} cafe{count !== 1 ? 's' : ''}</small>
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
            <div className="stat-label">Teams advance to Finals</div>
            <p className="muted" style={{ marginTop: '0.25rem', fontSize: '0.85rem' }}>2 per region</p>
          </div>
          <div className="stat stat-cyan">
            <div className="stat-value">1</div>
            <div className="stat-label">Champion crowned at Finals</div>
            <p className="muted" style={{ marginTop: '0.25rem', fontSize: '0.85rem' }}>Timișoara</p>
          </div>
        </div>
      </section>

      <div className="center mt-md">
        <Link to="/cafe/register" className="btn btn-primary">Register Your Cafe</Link>
      </div>
    </div>
  );
}
