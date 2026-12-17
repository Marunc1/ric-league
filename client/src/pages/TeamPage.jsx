import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';

const ROLE_LABELS = { top: 'Top', jungle: 'Jungle', mid: 'Mid', adc: 'ADC', support: 'Support' };

export default function TeamPage() {
  const { slug } = useParams();
  const [team, setTeam] = useState(null);

  useEffect(() => { api.teams.get(slug).then(setTeam).catch(() => {}); }, [slug]);

  if (!team) return <div className="text-center py-12 text-gray-500">Se incarca...</div>;

  const winrate = team.wins + team.losses > 0 ? Math.round((team.wins / (team.wins + team.losses)) * 100) : 0;

  return (
    <div className="animate-slide-up">
      <div className="bg-ric-card border border-ric-border rounded-2xl p-8 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-ric-gold/20 to-ric-blue/20 flex items-center justify-center font-black text-xl">
            {team.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-black">{team.name}</h1>
            <p className="text-sm text-gray-400">{team.city} • <Link to={`/cafes/${team.cafe_slug}`} className="text-ric-blue hover:underline">{team.cafe_name}</Link></p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-ric-bg rounded-xl p-3 text-center"><div className="text-xl font-black text-green-400">{team.wins}</div><div className="text-[10px] text-gray-500">Wins</div></div>
          <div className="bg-ric-bg rounded-xl p-3 text-center"><div className="text-xl font-black text-red-400">{team.losses}</div><div className="text-[10px] text-gray-500">Losses</div></div>
          <div className="bg-ric-bg rounded-xl p-3 text-center"><div className="text-xl font-black text-ric-gold">{winrate}%</div><div className="text-[10px] text-gray-500">Winrate</div></div>
          <div className="bg-ric-bg rounded-xl p-3 text-center"><div className="text-xl font-black text-purple-400">{team.points}</div><div className="text-[10px] text-gray-500">Points</div></div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h2 className="text-lg font-bold mb-3">Roster</h2>
          {team.coach_name && <div className="bg-ric-card border border-ric-border rounded-xl p-3 mb-2 text-sm"><span className="text-gray-500">Coach:</span> {team.coach_name}</div>}
          <div className="space-y-2">
            {team.roster?.map(p => (
              <Link key={p.id} to={`/players/${p.id}`} className="bg-ric-card border border-ric-border rounded-xl p-3 flex items-center justify-between hover:border-ric-gold/30 transition block">
                <div>
                  <div className="font-medium text-sm">{p.summoner_name}</div>
                  {p.riot_id && <div className="text-[10px] text-gray-500">{p.riot_id}</div>}
                </div>
                <div className="text-right">
                  <div className="text-xs text-ric-blue">{ROLE_LABELS[p.role] || p.role}</div>
                  <div className="text-[10px] text-gray-500">{p.rank}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-lg font-bold mb-3">Recent Matches</h2>
          <div className="space-y-2">
            {team.recent_matches?.map(m => {
              const isTeam1 = m.team1_id === team.id;
              const won = m.winner_id === team.id;
              return (
                <div key={m.id} className={`bg-ric-card border border-ric-border rounded-xl p-3 ${won ? 'border-green-500/30' : 'border-red-500/30'}`}>
                  <div className="flex items-center justify-between text-sm">
                    <span className={isTeam1 ? 'font-bold' : ''}>{m.team1_name}</span>
                    <span className="font-black">{m.team1_score} - {m.team2_score}</span>
                    <span className={!isTeam1 ? 'font-bold' : ''}>{m.team2_name}</span>
                  </div>
                  <div className={`text-center text-xs mt-1 ${won ? 'text-green-400' : 'text-red-400'}`}>{won ? 'WIN' : 'LOSS'}</div>
                </div>
              );
            })}
            {(!team.recent_matches || team.recent_matches.length === 0) && <p className="text-sm text-gray-500">No matches played yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
