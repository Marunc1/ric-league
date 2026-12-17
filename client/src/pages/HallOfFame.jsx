import { useState, useEffect } from 'react';
import { api } from '../api';

export default function HallOfFame() {
  const [awards, setAwards] = useState([]);
  const [season, setSeason] = useState('');
  const [seasons, setSeasons] = useState([]);

  useEffect(() => {
    api.hallOfFame.list().then(data => {
      setAwards(data);
      const s = [...new Set(data.map(a => a.season))].sort((a, b) => b - a);
      setSeasons(s);
      if (s.length > 0) setSeason(String(s[0]));
    }).catch(() => {});
  }, []);

  const filtered = season ? awards.filter(a => String(a.season) === season) : awards;

  const awardIcons = {
    'Champion': '🏆', 'MVP': '⭐', 'Best Coach': '🎯', 'Best Rookie': '🌟',
    'Most Improved': '📈', 'Best Support Player': '🛡️', 'Best ADC Player': '🎯',
    'Best Jungler': '🌿', 'Best Mid Laner': '⚡', 'Best Top Laner': '⚔️',
  };

  return (
    <div className="animate-slide-up">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black text-ric-gold mb-2">Hall of Fame</h1>
        <p className="text-gray-500">The greatest players and teams in RIC League history</p>
      </div>

      {seasons.length > 0 && (
        <div className="flex gap-2 mb-6 justify-center">
          {seasons.map(s => (
            <button key={s} onClick={() => setSeason(String(s))} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${season === String(s) ? 'bg-ric-gold text-black' : 'bg-ric-card border border-ric-border text-gray-400'}`}>
              Season {s}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 && <div className="bg-ric-card border border-ric-border rounded-xl p-12 text-center text-gray-500">No Hall of Fame entries yet.</div>}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(a => (
          <div key={a.id} className="bg-ric-card border border-ric-border rounded-xl p-5 hover:border-ric-gold/30 transition">
            <div className="flex items-center gap-3 mb-3">
              <div className="text-3xl">{awardIcons[a.award] || '🏅'}</div>
              <div>
                <div className="font-bold text-ric-gold">{a.award}</div>
                <div className="text-xs text-gray-500">Season {a.season}</div>
              </div>
            </div>
            {a.team_name && <div className="text-sm text-white font-medium">{a.team_name}</div>}
            {a.summoner_name && <div className="text-sm text-white font-medium">{a.summoner_name}</div>}
            {a.description && <div className="text-xs text-gray-500 mt-1">{a.description}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
