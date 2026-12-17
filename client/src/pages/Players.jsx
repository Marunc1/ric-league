import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const ROLE_LABELS = { top: 'Top', jungle: 'Jungle', mid: 'Mid', adc: 'ADC', support: 'Support' };
const ROLES = ['', 'top', 'jungle', 'mid', 'adc', 'support'];

export default function Players() {
  const [players, setPlayers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => {
    const q = roleFilter ? { role: roleFilter } : {};
    api.players.list(q).then(setPlayers).catch(() => {});
  }, [roleFilter]);

  const filtered = players.filter(p =>
    p.summoner_name.toLowerCase().includes(search.toLowerCase()) ||
    p.team_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.cafe_city?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">{players.length} registered players</p>
        <h1 className="page-title">Players</h1>
        <p className="page-subtitle">Summoners, ranks, and the roles they lock in.</p>
      </header>
      <div className="toolbar">
        <label className="sr-only" htmlFor="player-search">Search players</label>
        <input id="player-search" type="search" placeholder="Search players..." value={search} onChange={e => setSearch(e.target.value)} className="input search-input" />
        <div className="segmented" role="group" aria-label="Filter by role">
          {ROLES.map(r => (
            <button key={r || 'all'} type="button" aria-pressed={roleFilter === r} onClick={() => setRoleFilter(r)}>
              {r ? ROLE_LABELS[r] : 'All'}
            </button>
          ))}
        </div>
      </div>
      <div className="panel-grid cols-3-lg cols-2">
        {filtered.map(p => (
          <Link key={p.id} to={`/players/${p.id}`} className="card card-pad card-interactive">
            <div className="roster-link">
              <div>
                <h2 style={{ fontSize: '1.15rem', textTransform: 'none' }}>{p.summoner_name}</h2>
                {p.riot_id && <p className="sub">{p.riot_id}</p>}
              </div>
              <span className="badge badge-cyan">{ROLE_LABELS[p.role] || 'N/A'}</span>
            </div>
            <p className="secondary" style={{ margin: '0.55rem 0', fontSize: '0.92rem' }}>{p.team_name || 'No team'}{p.cafe_city ? ` · ${p.cafe_city}` : ''}</p>
            <div className="record">
              <span className="muted">{p.rank}</span>
              <span className="win">{p.wins}W</span>
              <span className="loss">{p.losses}L</span>
              {p.mvp_points > 0 && <span className="gold">{p.mvp_points} MVP</span>}
            </div>
          </Link>
        ))}
      </div>
      {filtered.length === 0 && <div className="card empty">No players found.</div>}
    </div>
  );
}
