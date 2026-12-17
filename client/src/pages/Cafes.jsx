import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Cafes() {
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
        <p className="eyebrow">Partner venues</p>
        <h1 className="page-title">Internet Cafes</h1>
        <p className="page-subtitle">Official RIC League venues hosting local qualifiers.</p>
      </header>

      <div className="toolbar">
        <label className="sr-only" htmlFor="cafe-search">Search cafes by name or city</label>
        <input
          id="cafe-search"
          type="search"
          placeholder="Search cafes by name or city..."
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
              <div className="mini-stat"><strong className="stat-cyan" style={{ color: 'var(--color-cyan)' }}>{c.capacity}</strong><span>PCs</span></div>
              <div className="mini-stat"><strong style={{ color: 'var(--color-gold)' }}>{c.team_count || 0}</strong><span>Teams</span></div>
              <div className="mini-stat"><strong style={{ color: 'var(--color-violet)' }}>{c.player_count || 0}</strong><span>Players</span></div>
            </div>
            {c.is_official_venue ? (
              <div className="kicker-row" style={{ justifyContent: 'center' }}>
                <span className="badge badge-gold">Official RIC Venue</span>
              </div>
            ) : null}
          </Link>
        ))}
      </div>

      {filtered.length === 0 && <div className="card empty">No cafes found.</div>}
    </div>
  );
}
