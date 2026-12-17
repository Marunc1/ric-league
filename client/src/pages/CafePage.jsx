import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';

const ROLE_LABELS = { top: 'Top', jungle: 'Jungle', mid: 'Mid', adc: 'ADC', support: 'Support' };

export default function CafePage() {
  const { slug } = useParams();
  const [cafe, setCafe] = useState(null);

  useEffect(() => { api.cafes.get(slug).then(setCafe).catch(() => {}); }, [slug]);

  if (!cafe) return <div className="text-center py-12 text-gray-500">Se incarca...</div>;

  return (
    <div className="animate-slide-up">
      <div className="bg-ric-card border border-ric-border rounded-2xl p-8 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-ric-gold to-ric-blue flex items-center justify-center font-black text-xl">
            {cafe.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-black">{cafe.name}</h1>
            <p className="text-sm text-gray-400">{cafe.city} • {cafe.region_name}</p>
            {cafe.is_official_venue ? <span className="text-[10px] text-ric-gold bg-ric-gold/10 px-2 py-0.5 rounded-full">Official RIC Venue</span> : null}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Capacity', value: `${cafe.capacity} PCs`, color: 'text-ric-blue' },
            { label: 'Championships', value: cafe.championships, color: 'text-ric-gold' },
            { label: 'Players Registered', value: cafe.player_count, color: 'text-purple-400' },
            { label: 'Teams', value: cafe.team_count, color: 'text-green-400' },
          ].map(s => (
            <div key={s.label} className="bg-ric-bg rounded-xl p-3 text-center">
              <div className={`text-xl font-black ${s.color}`}>{s.value}</div>
              <div className="text-[10px] text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {cafe.teams?.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold mb-3">Teams</h2>
          <div className="grid md:grid-cols-2 gap-3">
            {cafe.teams.map(t => (
              <Link key={t.id} to={`/teams/${t.slug}`} className="bg-ric-card border border-ric-border rounded-xl p-4 hover:border-ric-gold/30 transition block">
                <div className="font-bold">{t.name}</div>
                <div className="text-xs text-gray-500">Captain: {t.captain_name}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {cafe.players?.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold mb-3">Players</h2>
          <div className="grid md:grid-cols-3 gap-3">
            {cafe.players.map(p => (
              <Link key={p.id} to={`/players/${p.id}`} className="bg-ric-card border border-ric-border rounded-xl p-3 hover:border-ric-gold/30 transition block">
                <div className="font-medium text-sm">{p.summoner_name}</div>
                <div className="text-xs text-gray-500">{ROLE_LABELS[p.role] || p.role} • {p.rank}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {cafe.upcoming_events?.length > 0 && (
        <div>
          <h2 className="text-lg font-bold mb-3">Upcoming Events</h2>
          <div className="space-y-2">
            {cafe.upcoming_events.map(e => (
              <div key={e.id} className="bg-ric-card border border-ric-border rounded-xl p-3 flex items-center justify-between">
                <span className="font-medium text-sm">{e.event_name}</span>
                <span className="text-xs text-gray-500">{e.date}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
