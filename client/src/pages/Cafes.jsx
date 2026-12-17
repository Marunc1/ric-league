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
    <div className="animate-slide-up">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-black text-ric-gold mb-2">Internet Cafes</h1>
        <p className="text-gray-500">Official RIC League partner venues</p>
      </div>

      <input type="text" placeholder="Search cafes by name or city..." value={search} onChange={e => setSearch(e.target.value)}
        className="w-full max-w-md mx-auto block mb-6 bg-ric-card border border-ric-border rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-ric-gold" />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(c => (
          <Link key={c.id} to={`/cafes/${c.slug}`} className="bg-ric-card border border-ric-border rounded-xl p-5 hover:border-ric-gold/50 transition block">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-ric-gold/20 to-ric-blue/20 flex items-center justify-center font-bold text-ric-gold text-sm">
                {c.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="font-bold">{c.name}</div>
                <div className="text-xs text-gray-500">{c.city}</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-ric-bg rounded-lg p-2">
                <div className="text-sm font-bold text-ric-blue">{c.capacity}</div>
                <div className="text-[9px] text-gray-500">PCs</div>
              </div>
              <div className="bg-ric-bg rounded-lg p-2">
                <div className="text-sm font-bold text-ric-gold">{c.team_count || 0}</div>
                <div className="text-[9px] text-gray-500">Teams</div>
              </div>
              <div className="bg-ric-bg rounded-lg p-2">
                <div className="text-sm font-bold text-purple-400">{c.player_count || 0}</div>
                <div className="text-[9px] text-gray-500">Players</div>
              </div>
            </div>
            {c.is_official_venue ? (
              <div className="mt-3 text-center text-[10px] text-ric-gold bg-ric-gold/10 rounded-full py-1">Official RIC Venue</div>
            ) : null}
          </Link>
        ))}
      </div>

      {filtered.length === 0 && <div className="bg-ric-card border border-ric-border rounded-xl p-12 text-center text-gray-500">No cafes found.</div>}
    </div>
  );
}
