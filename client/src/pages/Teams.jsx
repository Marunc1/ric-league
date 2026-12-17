import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => { api.teams.list({ status: 'approved' }).then(setTeams).catch(() => {}); }, []);

  const filtered = teams.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.city.toLowerCase().includes(search.toLowerCase()) ||
    t.cafe_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">{teams.length} registered teams</p>
        <h1 className="page-title">Teams</h1>
        <p className="page-subtitle">Approved rosters competing for a regional spot.</p>
      </header>
      <div className="toolbar">
        <label className="sr-only" htmlFor="team-search">Search teams</label>
        <input id="team-search" type="search" placeholder="Search teams..." value={search} onChange={e => setSearch(e.target.value)} className="input search-input" />
      </div>
      <div className="panel-grid cols-3-lg cols-2">
        {filtered.map(t => (
          <Link key={t.id} to={`/teams/${t.slug}`} className="card card-pad card-interactive">
            <div className="identity">
              <span className="mono" aria-hidden="true">{t.name.slice(0, 2).toUpperCase()}</span>
              <div>
                <h2 style={{ fontSize: '1.15rem', textTransform: 'none' }}>{t.name}</h2>
                <p className="muted" style={{ fontSize: '0.9rem' }}>{t.city}</p>
              </div>
            </div>
            <p className="secondary" style={{ marginTop: '0.75rem', fontSize: '0.92rem' }}>Cafe: {t.cafe_name}</p>
            <div className="record mt-sm">
              <span className="win">{t.wins}W</span>
              <span className="loss">{t.losses}L</span>
              <span className="gold">{t.points} pts</span>
            </div>
          </Link>
        ))}
      </div>
      {filtered.length === 0 && <div className="card empty">No teams found.</div>}
    </div>
  );
}
