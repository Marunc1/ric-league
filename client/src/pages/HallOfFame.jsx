import { useState, useEffect } from 'react';
import { api } from '../api';
import { useI18n } from '../I18n';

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
    <div>
      <header className="page-header">
        <p className="eyebrow">{t('hof.eyebrow')}</p>
        <h1 className="page-title">{t('hof.title')}</h1>
        <p className="page-subtitle">{t('hof.sub')}</p>
      </header>

      {seasons.length > 0 && (
        <div className="segmented" role="group" aria-label={t('hof.seasons')} style={{ width: 'fit-content', margin: '0 0 1.5rem' }}>
          {seasons.map(s => (
            <button key={s} type="button" aria-pressed={season === String(s)} onClick={() => setSeason(String(s))}>
              {t('common.season', { n: s })}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 && <div className="card empty">{t('hof.empty')}</div>}

      {filtered.length > 0 && (
        <div className="card table-wrap">
          <table className="data-table">
            <caption className="sr-only">{t('hof.title')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('player.awards')}</th>
                <th scope="col">{t('standings.team')}</th>
                <th scope="col">{t('hof.seasons')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id}>
                  <td>{a.award}</td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{a.team_name || a.summoner_name || '—'}</div>
                    {a.team_name && a.summoner_name ? <div className="sub">{a.summoner_name}</div> : null}
                    {a.description ? <div className="sub">{a.description}</div> : null}
                  </td>
                  <td className="num">{a.season}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
