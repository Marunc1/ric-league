import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useI18n } from '../I18n';

export default function Cafes() {
  const { t } = useI18n();
  const [cafes, setCafes] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => { api.cafes.list().then(setCafes).catch(() => {}); }, []);

  const filtered = cafes.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">{t('cafes.eyebrow')}</p>
        <h1 className="page-title">{t('cafes.title')}</h1>
        <p className="page-subtitle">{t('cafes.sub')}</p>
      </header>

      <div className="toolbar">
        <label className="sr-only" htmlFor="cafe-search">{t('cafes.search')}</label>
        <input
          id="cafe-search"
          type="search"
          placeholder={t('cafes.search')}
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input search-input"
        />
      </div>

      <div className="panel-grid cols-3-lg cols-2">
        {filtered.map(c => (
          <Link key={c.id} to={`/cafes/${c.slug}`} className="card card-pad card-interactive">
            <div className="identity">
              <span className="mono" aria-hidden="true">{c.name.slice(0, 2).toUpperCase()}</span>
              <div>
                <h2 style={{ fontSize: '1.2rem', textTransform: 'none' }}>{c.name}</h2>
                <p className="muted" style={{ fontSize: '0.9rem' }}>{c.city}</p>
              </div>
            </div>
            <div className="mini-stats">
              <div className="mini-stat"><strong className="stat-cyan" style={{ color: 'var(--color-cyan)' }}>{c.capacity}</strong><span>{t('common.pcs')}</span></div>
              <div className="mini-stat"><strong style={{ color: 'var(--color-gold)' }}>{c.team_count || 0}</strong><span>{t('common.teams')}</span></div>
              <div className="mini-stat"><strong style={{ color: 'var(--color-violet)' }}>{c.player_count || 0}</strong><span>{t('common.players')}</span></div>
            </div>
            {c.is_official_venue ? (
              <div className="kicker-row" style={{ justifyContent: 'center' }}>
                <span className="badge badge-gold">{t('common.official')}</span>
              </div>
            ) : null}
          </Link>
        ))}
      </div>

      {filtered.length === 0 && <div className="card empty">{t('cafes.empty')}</div>}
    </div>
  );
}
