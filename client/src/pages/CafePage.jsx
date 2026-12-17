import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';

const ROLE_LABELS = { top: 'Top', jungle: 'Jungle', mid: 'Mid', adc: 'ADC', support: 'Support' };

export default function CafePage() {
  const { slug } = useParams();
  const [cafe, setCafe] = useState(null);

  useEffect(() => { api.cafes.get(slug).then(setCafe).catch(() => {}); }, [slug]);

  if (!cafe) return <p className="empty" role="status">Se incarca...</p>;

  return (
    <div className="rise">
      <header className="card card-pad-lg">
        <div className="identity">
          <span className="mono mono-lg" aria-hidden="true">{cafe.name.slice(0, 2).toUpperCase()}</span>
          <div>
            <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', textTransform: 'uppercase' }}>{cafe.name}</h1>
            <p className="secondary">{cafe.city} · {cafe.region_name}</p>
            {cafe.is_official_venue ? <div className="kicker-row"><span className="badge badge-gold">Official RIC Venue</span></div> : null}
          </div>
        </div>
        <div className="profile-stats cols-4">
          {[
            { label: 'Capacity', value: `${cafe.capacity} PCs`, tone: 'cyan' },
            { label: 'Championships', value: cafe.championships, tone: 'gold' },
            { label: 'Players Registered', value: cafe.player_count, tone: 'violet' },
            { label: 'Teams', value: cafe.team_count, tone: 'win' },
          ].map(s => (
            <div key={s.label} className={`mini-stat stat-${s.tone}`}>
              <strong className="stat-value" style={{ fontSize: '1.35rem' }}>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </header>

      {cafe.teams?.length > 0 && (
        <section>
          <div className="section-head"><h2>Teams</h2></div>
          <div className="panel-grid cols-2">
            {cafe.teams.map(t => (
              <Link key={t.id} to={`/teams/${t.slug}`} className="card card-pad card-interactive">
                <h3 style={{ fontSize: '1.15rem', textTransform: 'none' }}>{t.name}</h3>
                <p className="muted" style={{ marginTop: '0.25rem' }}>Captain: {t.captain_name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {cafe.players?.length > 0 && (
        <section>
          <div className="section-head"><h2>Players</h2></div>
          <div className="panel-grid cols-3">
            {cafe.players.map(p => (
              <Link key={p.id} to={`/players/${p.id}`} className="card card-pad card-interactive">
                <h3 style={{ fontSize: '1.05rem', textTransform: 'none' }}>{p.summoner_name}</h3>
                <p className="muted" style={{ marginTop: '0.2rem' }}>{ROLE_LABELS[p.role] || p.role} · {p.rank}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {cafe.upcoming_events?.length > 0 && (
        <section>
          <div className="section-head"><h2>Upcoming Events</h2></div>
          <div className="stack">
            {cafe.upcoming_events.map(e => (
              <div key={e.id} className="card card-pad roster-link">
                <span style={{ fontWeight: 700 }}>{e.event_name}</span>
                <time className="muted" dateTime={e.date}>{e.date}</time>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
