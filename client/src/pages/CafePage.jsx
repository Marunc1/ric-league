import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import { useI18n } from '../I18n';
import { regionLabel } from '../i18n';

export default function CafePage() {
  const { t, lang } = useI18n();
  const { slug } = useParams();
  const [cafe, setCafe] = useState(null);

  useEffect(() => { api.cafes.get(slug).then(setCafe).catch(() => {}); }, [slug]);

  if (!cafe) return <p className="empty" role="status">{t('common.loading')}</p>;

  return (
    <div className="rise">
      <header className="card card-pad-lg">
        <div className="identity">
          <span className="mono mono-lg" aria-hidden="true">{cafe.name.slice(0, 2).toUpperCase()}</span>
          <div>
            <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', textTransform: 'uppercase' }}>{cafe.name}</h1>
            <p className="secondary">{cafe.city} · {regionLabel(lang, cafe.region_name)}</p>
            {cafe.is_official_venue ? <div className="kicker-row"><span className="badge badge-gold">{t('common.official')}</span></div> : null}
          </div>
        </div>
        <div className="profile-stats cols-4">
          {[
            { label: t('cafe.capacity'), value: `${cafe.capacity} ${t('common.pcs')}`, tone: 'cyan' },
            { label: t('cafe.championships'), value: cafe.championships, tone: 'gold' },
            { label: t('cafe.playersReg'), value: cafe.player_count, tone: 'violet' },
            { label: t('common.teams'), value: cafe.team_count, tone: 'win' },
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
          <div className="section-head"><h2>{t('common.teams')}</h2></div>
          <div className="panel-grid cols-2">
            {cafe.teams.map(team => (
              <Link key={team.id} to={`/teams/${team.slug}`} className="card card-pad card-interactive">
                <h3 style={{ fontSize: '1.15rem', textTransform: 'none' }}>{team.name}</h3>
                <p className="muted" style={{ marginTop: '0.25rem' }}>{t('common.captain')}: {team.captain_name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {cafe.players?.length > 0 && (
        <section>
          <div className="section-head"><h2>{t('common.players')}</h2></div>
          <div className="panel-grid cols-3">
            {cafe.players.map(p => (
              <Link key={p.id} to={`/players/${p.id}`} className="card card-pad card-interactive">
                <h3 style={{ fontSize: '1.05rem', textTransform: 'none' }}>{p.summoner_name}</h3>
                <p className="muted" style={{ marginTop: '0.2rem' }}>{p.role ? t('role.' + p.role) : p.role} · {p.rank}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {cafe.upcoming_events?.length > 0 && (
        <section>
          <div className="section-head"><h2>{t('cafe.upcoming')}</h2></div>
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
