import { useState, useEffect } from 'react';
import { api } from '../api';
import { useI18n } from '../I18n';

const AWARD_ICONS = {
  'Champion': '🏆', 'MVP': '⭐', 'Best Coach': '🎯', 'Best Rookie': '🌟',
  'Most Improved': '📈', 'Best Support Player': '🛡️', 'Best ADC Player': '🎯',
  'Best Jungler': '🌿', 'Best Mid Laner': '⚡', 'Best Top Laner': '⚔️',
};

export default function HallOfFame() {
  const { t } = useI18n();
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

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">{t('hof.eyebrow')}</p>
        <h1 className="page-title">{t('hof.title')}</h1>
        <p className="page-subtitle">{t('hof.sub')}</p>
      </header>

      {seasons.length > 0 && (
        <div className="segmented" role="group" aria-label={t('hof.seasons')} style={{ width: 'fit-content', margin: '0 auto 1.5rem' }}>
          {seasons.map(s => (
            <button key={s} type="button" aria-pressed={season === String(s)} onClick={() => setSeason(String(s))}>
              {t('common.season', { n: s })}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 && <div className="card empty">{t('hof.empty')}</div>}

      <div className="panel-grid cols-3-lg cols-2">
        {filtered.map(a => (
          <article key={a.id} className="card card-pad card-interactive" style={{ cursor: 'default' }}>
            <div className="identity">
              <span className="award-icon" aria-hidden="true">{AWARD_ICONS[a.award] || '🏅'}</span>
              <div>
                <h2 className="gold" style={{ fontSize: '1.2rem', textTransform: 'none' }}>{a.award}</h2>
                <p className="muted" style={{ fontSize: '0.85rem' }}>{t('common.season', { n: a.season })}</p>
              </div>
            </div>
            {a.team_name && <p style={{ marginTop: '0.8rem', fontWeight: 700 }}>{a.team_name}</p>}
            {a.summoner_name && <p style={{ marginTop: '0.35rem', fontWeight: 700 }}>{a.summoner_name}</p>}
            {a.description && <p className="secondary" style={{ marginTop: '0.35rem', fontSize: '0.92rem' }}>{a.description}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
