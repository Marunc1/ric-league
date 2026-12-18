import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import { useI18n } from '../I18n';

export default function PlayerPage() {
  const { t } = useI18n();
  const { id } = useParams();
  const [player, setPlayer] = useState(null);

  useEffect(() => { api.players.get(id).then(setPlayer).catch(() => {}); }, [id]);

  if (!player) return <p className="empty" role="status">{t('common.loading')}</p>;

  const winrate = player.matches_played > 0 ? Math.round((player.wins / player.matches_played) * 100) : 0;

  const stats = [
    { label: t('player.rank'), value: player.rank, tone: 'gold' },
    { label: t('player.role'), value: player.role ? t('role.' + player.role) : t('role.na'), tone: 'cyan' },
    { label: t('player.mvp'), value: player.mvp_points, tone: 'gold' },
    { label: t('player.seasons'), value: player.seasons_played, tone: 'violet' },
    { label: t('player.matches'), value: player.matches_played, tone: '' },
    { label: t('common.winrate'), value: `${winrate}%`, tone: winrate >= 50 ? 'win' : 'loss' },
  ];

  return (
    <div className="rise">
      <header className="card card-pad-lg">
        <div className="identity">
          <span className="mono mono-lg" aria-hidden="true">{player.summoner_name.slice(0, 2).toUpperCase()}</span>
          <div>
            <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', textTransform: 'uppercase' }}>{player.summoner_name}</h1>
            {player.riot_id && <p className="muted">{player.riot_id}</p>}
          </div>
        </div>

        <div className="profile-stats cols-6">
          {stats.map(s => (
            <div key={s.label} className={`mini-stat stat-${s.tone}`}>
              <strong className="stat-value" style={{ fontSize: '1.25rem' }}>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        <div className="record mt-md" style={{ fontWeight: 600 }}>
          {player.team_name && <span>{t('player.team')}: <Link to={`/teams/${player.team_slug}`} className="entity-link">{player.team_name}</Link></span>}
          {player.cafe_name && <span>{t('player.cafe')}: <Link to={`/cafes/${player.cafe_slug}`} className="entity-link">{player.cafe_name}</Link></span>}
          {player.cafe_city && <span className="muted">{player.cafe_city}</span>}
        </div>
      </header>

      {player.awards?.length > 0 && (
        <section>
          <div className="section-head"><h2 className="gold">{t('player.awards')}</h2></div>
          <div className="kicker-row">
            {player.awards.map(a => (
              <div key={a.id} className="card" style={{ padding: '0.65rem 0.85rem', borderColor: 'rgb(var(--gold-rgb) / 0.4)' }}>
                <div className="gold" style={{ fontWeight: 700 }}>{a.award}</div>
                <div className="sub">{t('common.season', { n: a.season })}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {player.match_history?.length > 0 && (
        <section>
          <div className="section-head"><h2>{t('player.history')}</h2></div>
          <div className="stack">
            {player.match_history.map(m => {
              const won = m.winner_id === player.team_id;
              return (
                <article key={m.id} className={`card card-pad ${won ? 'result-win' : 'result-loss'}`}>
                  <div className="scoreline">
                    <span className="side" style={{ fontWeight: m.team1_id === player.team_id ? 750 : 500 }}>{m.team1_name}</span>
                    <span className="score">{m.team1_score} – {m.team2_score}</span>
                    <span className="side right" style={{ fontWeight: m.team2_id === player.team_id ? 750 : 500 }}>{m.team2_name}</span>
                    <span className={`badge ${won ? 'badge-win' : 'badge-loss'}`}>{won ? 'W' : 'L'}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
