import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';

const ROLE_LABELS = { top: 'Top', jungle: 'Jungle', mid: 'Mid', adc: 'ADC', support: 'Support' };
const RANKS = ['Unranked','Iron','Bronze','Silver','Gold','Platinum','Emerald','Diamond','Master','Grandmaster','Challenger'];

export default function PlayerPage() {
  const { id } = useParams();
  const [player, setPlayer] = useState(null);

  useEffect(() => { api.players.get(id).then(setPlayer).catch(() => {}); }, [id]);

  if (!player) return <div className="text-center py-12 text-gray-500">Se incarca...</div>;

  const winrate = player.matches_played > 0 ? Math.round((player.wins / player.matches_played) * 100) : 0;

  return (
    <div className="animate-slide-up">
      <div className="bg-ric-card border border-ric-border rounded-2xl p-8 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-ric-gold/20 to-ric-accent/20 flex items-center justify-center font-black text-lg">
            {player.summoner_name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-black">{player.summoner_name}</h1>
            {player.riot_id && <div className="text-sm text-gray-500">{player.riot_id}</div>}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-4">
          {[
            { label: 'Rank', value: player.rank, color: 'text-ric-gold' },
            { label: 'Main Role', value: ROLE_LABELS[player.role] || 'N/A', color: 'text-ric-blue' },
            { label: 'MVP', value: player.mvp_points, color: 'text-ric-gold' },
            { label: 'Seasons', value: player.seasons_played, color: 'text-purple-400' },
            { label: 'Matches', value: player.matches_played, color: 'text-white' },
            { label: 'Winrate', value: `${winrate}%`, color: winrate >= 50 ? 'text-green-400' : 'text-red-400' },
          ].map(s => (
            <div key={s.label} className="bg-ric-bg rounded-xl p-3 text-center">
              <div className={`text-lg font-black ${s.color}`}>{s.value}</div>
              <div className="text-[10px] text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-4 text-sm">
          {player.team_name && <span>Team: <Link to={`/teams/${player.team_slug}`} className="text-ric-blue hover:underline">{player.team_name}</Link></span>}
          {player.cafe_name && <span>Cafe: <Link to={`/cafes/${player.cafe_slug}`} className="text-ric-blue hover:underline">{player.cafe_name}</Link></span>}
          {player.cafe_city && <span className="text-gray-500">{player.cafe_city}</span>}
        </div>
      </div>

      {player.awards?.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold mb-3 text-ric-gold">Awards</h2>
          <div className="flex flex-wrap gap-2">
            {player.awards.map(a => (
              <div key={a.id} className="bg-ric-gold/10 border border-ric-gold/30 rounded-lg px-3 py-2">
                <div className="text-sm font-bold text-ric-gold">{a.award}</div>
                <div className="text-xs text-gray-500">Season {a.season}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {player.match_history?.length > 0 && (
        <div>
          <h2 className="text-lg font-bold mb-3">Match History</h2>
          <div className="space-y-2">
            {player.match_history.map(m => (
              <div key={m.id} className="bg-ric-card border border-ric-border rounded-xl p-3 flex items-center justify-between text-sm">
                <span className={m.team1_id === player.team_id ? 'font-bold' : ''}>{m.team1_name}</span>
                <span className="font-black">{m.team1_score} - {m.team2_score}</span>
                <span className={m.team2_id === player.team_id ? 'font-bold' : ''}>{m.team2_name}</span>
                <span className={`text-xs ml-2 ${m.winner_id === player.team_id ? 'text-green-400' : 'text-red-400'}`}>
                  {m.winner_id === player.team_id ? 'W' : 'L'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
