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
    <div className="animate-slide-up">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-black text-ric-gold mb-2">Players</h1>
        <p className="text-gray-500">{players.length} registered players</p>
      </div>
      <div className="flex flex-wrap gap-3 mb-6 justify-center">
        <input type="text" placeholder="Search players..." value={search} onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] max-w-md bg-ric-card border border-ric-border rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-ric-gold" />
        <div className="flex gap-1">
          {ROLES.map(r => (
            <button key={r} onClick={() => setRoleFilter(r)} className={`px-3 py-1 rounded-lg text-xs transition ${roleFilter === r ? 'bg-ric-gold text-black' : 'bg-ric-card border border-ric-border text-gray-400'}`}>
              {r ? ROLE_LABELS[r] : 'All'}
            </button>
          ))}
        </div>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(p => (
          <Link key={p.id} to={`/players/${p.id}`} className="bg-ric-card border border-ric-border rounded-xl p-4 hover:border-ric-gold/30 transition block">
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="font-bold">{p.summoner_name}</div>
                {p.riot_id && <div className="text-[10px] text-gray-500">{p.riot_id}</div>}
              </div>
              <span className="text-xs text-ric-blue bg-ric-blue/10 px-2 py-0.5 rounded-full">{ROLE_LABELS[p.role] || 'N/A'}</span>
            </div>
            <div className="text-xs text-gray-500 mb-2">{p.team_name || 'No team'} • {p.cafe_city || ''}</div>
            <div className="flex gap-3 text-xs">
              <span className="text-gray-500">{p.rank}</span>
              <span className="text-green-400">{p.wins}W</span>
              <span className="text-red-400">{p.losses}L</span>
              {p.mvp_points > 0 && <span className="text-ric-gold">{p.mvp_points} MVP</span>}
            </div>
          </Link>
        ))}
      </div>
      {filtered.length === 0 && <div className="bg-ric-card border border-ric-border rounded-xl p-12 text-center text-gray-500">No players found.</div>}
    </div>
  );
}
