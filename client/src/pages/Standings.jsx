import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useI18n } from '../I18n';
import { formatNumber } from '../i18n';

export default function Standings() {
  const { t, lang } = useI18n();
  const [standings, setStandings] = useState([]);

  useEffect(() => { api.standings().then(setStandings).catch(() => {}); }, []);

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">{t('common.season', { n: new Date().getFullYear() })}</p>
        <h1 className="page-title">{t('standings.title')}</h1>
        <p className="page-subtitle">{t('standings.sub')}</p>
      </header>
      <div className="card table-wrap">
        <table className="data-table">
          <caption className="sr-only">{t('standings.caption')}</caption>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">{t('standings.team')}</th>
              <th scope="col" className="hide-sm">{t('standings.city')}</th>
              <th scope="col" className="num">{t('common.w')}</th>
              <th scope="col" className="num">{t('common.l')}</th>
              <th scope="col" className="hide-sm">{t('common.winrate')}</th>
              <th scope="col" className="num">{t('common.pts')}</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((row, i) => {
              const wr = row.wins + row.losses > 0 ? Math.round((row.wins / (row.wins + row.losses)) * 100) : 0;
              return (
                <tr key={row.id} className={i < 3 ? 'is-podium' : undefined}>
                  <td><span className={`rank rank-${i < 3 ? i + 1 : 'n'}`}>{formatNumber(i + 1, lang)}</span></td>
                  <td>
                    <div className="team-cell">
                      <span className="mono" aria-hidden="true">{row.name.slice(0, 2).toUpperCase()}</span>
                      <div>
                        <Link to={`/teams/${row.slug}`} className="entity-link">{row.name}</Link>
                        <small className="sub">{row.cafe_name}</small>
                      </div>
                    </div>
                  </td>
                  <td className="secondary hide-sm">{row.city}</td>
                  <td className="num win">{formatNumber(row.wins, lang)}</td>
                  <td className="num loss">{formatNumber(row.losses, lang)}</td>
                  <td className="hide-sm">
                    <div className="wr" aria-label={t('standings.wr', { n: formatNumber(wr, lang) })}>
                      <span className="wr-track"><span className="wr-bar" style={{ width: `${wr}%` }} /></span>
                      <span>{formatNumber(wr, lang)}%</span>
                    </div>
                  </td>
                  <td className="pts">{formatNumber(row.points, lang)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {standings.length === 0 && <div className="empty">{t('standings.empty')}</div>}
      </div>
    </div>
  );
}
