import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';

const ROLE_LABELS = { top: 'Top', jungle: 'Jungle', mid: 'Mid', adc: 'ADC', support: 'Support' };

export default function TeamPage() {
  const { slug } = useParams();
  const [team, setTeam] = useState(null);

  useEffect(() => { api.teams.get(slug).then(setTeam).catch(() => {}); }, [slug]);

  if (!team) return <p className="empty" role="status">Se incarca...</p>;

  const winrate = team.wins + team.losses > 0 ? Math.round((team.wins / (team.wins + team.losses)) * 100) : 0;

  return (
    <div className="rise">
      <header className="card card-pad-lg">
        <div className="identity">
          <span className="mono mono-lg" aria-hidden="true">{team.name.slice(0, 2).toUpperCase()}</span>
          <div>
            <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', textTransform: 'uppercase' }}>{team.name}</h1>
            <p className="secondary">
              {team.city} · <Link to={`/cafes/${team.cafe_slug}`} className="entity-link">{team.cafe_name}</Link>
            </p>
          </div>
        </div>
        <div className="profile-stats cols-4">
          <div className="mini-stat"><strong className="win">{team.wins}</strong><span>Wins</span></div>
          <div className="mini-stat"><strong className="loss">{team.losses}</strong><span>Losses</span></div>
          <div className="mini-stat"><strong className="gold">{winrate}%</strong><span>Winrate</span></div>
          <div className="mini-stat"><strong style={{ color: 'var(--color-violet)' }}>{team.points}</strong><span>Points</span></div>
        </div>
      </header>

      <div className="split" style={{ marginTop: '1.5rem' }}>
        <section>
          <h2 style={{ fontSize: '1.45rem', textTransform: 'uppercase', marginBottom: '0.8rem' }}>Roster</h2>
          {team.coach_name && (
            <div className="card card-pad" style={{ marginBottom: '0.6rem' }}>
              <span className="muted">Coach</span> <strong>{team.coach_name}</strong>
            </div>
          )}
          <div className="stack">
            {team.roster?.map(p => (
              <Link key={p.id} to={`/players/${p.id}`} className="card card-pad card-interactive roster-link">
                <div>
                  <div style={{ fontWeight: 700 }}>{p.summoner_name}</div>
                  {p.riot_id && <div className="sub">{p.riot_id}</div>}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="badge badge-cyan">{ROLE_LABELS[p.role] || p.role}</div>
                  <div className="sub" style={{ marginTop: '0.25rem' }}>{p.rank}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section>
          <h2 style={{ fontSize: '1.45rem', textTransform: 'uppercase', marginBottom: '0.8rem' }}>Recent Matches</h2>
          <div className="stack">
            {team.recent_matches?.map(m => {
              const isTeam1 = m.team1_id === team.id;
              const won = m.winner_id === team.id;
              return (
                <article key={m.id} className={`card card-pad ${won ? 'result-win' : 'result-loss'}`}>
                  <div className="scoreline">
                    <span className={`side${isTeam1 ? '' : ''}`} style={{ fontWeight: isTeam1 ? 750 : 500 }}>{m.team1_name}</span>
                    <span className="score">{m.team1_score} – {m.team2_score}</span>
                    <span className="side right" style={{ fontWeight: !isTeam1 ? 750 : 500 }}>{m.team2_name}</span>
                    <span className={`badge ${won ? 'badge-win' : 'badge-loss'}`}>{won ? 'Win' : 'Loss'}</span>
                  </div>
                </article>
              );
            })}
            {(!team.recent_matches || team.recent_matches.length === 0) && <p className="secondary">No matches played yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
