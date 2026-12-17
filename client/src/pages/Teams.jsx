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
    <div className="animate-slide-up">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-black text-ric-gold mb-2">Teams</h1>
        <p className="text-gray-500">{teams.length} registered teams</p>
      </div>
      <input type="text" placeholder="Search teams..." value={search} onChange={e => setSearch(e.target.value)}
        className="w-full max-w-md mx-auto block mb-6 bg-ric-card border border-ric-border rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-ric-gold" />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(t => (
          <Link key={t.id} to={`/teams/${t.slug}`} className="bg-ric-card border border-ric-border rounded-xl p-5 hover:border-ric-gold/50 transition block">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-ric-gold/20 to-ric-blue/20 flex items-center justify-center font-bold text-ric-gold text-xs">
                {t.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="font-bold">{t.name}</div>
                <div className="text-xs text-gray-500">{t.city}</div>
              </div>
            </div>
            <div className="text-xs text-gray-500">Cafe: {t.cafe_name}</div>
            <div className="flex gap-4 mt-3 text-xs">
              <span className="text-green-400">{t.wins}W</span>
              <span className="text-red-400">{t.losses}L</span>
              <span className="text-gray-500">{t.points}pts</span>
            </div>
          </Link>
        ))}
      </div>
      {filtered.length === 0 && <div className="bg-ric-card border border-ric-border rounded-xl p-12 text-center text-gray-500">No teams found.</div>}
    </div>
  );
}
