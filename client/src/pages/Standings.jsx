import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Standings() {
  const [standings, setStandings] = useState([]);

  useEffect(() => { api.standings().then(setStandings).catch(() => {}); }, []);

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">Season {new Date().getFullYear()}</p>
        <h1 className="page-title">Standings</h1>
        <p className="page-subtitle">Approved teams, ordered by points.</p>
      </header>
      <div className="card table-wrap">
        <table className="data-table">
          <caption className="sr-only">Season standings</caption>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Team</th>
              <th scope="col" className="hide-sm">City</th>
              <th scope="col" className="num">W</th>
              <th scope="col" className="num">L</th>
              <th scope="col" className="hide-sm">Win rate</th>
              <th scope="col" className="num">Pts</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((t, i) => {
              const wr = t.wins + t.losses > 0 ? Math.round((t.wins / (t.wins + t.losses)) * 100) : 0;
              return (
                <tr key={t.id} className={i < 3 ? 'is-podium' : undefined}>
                  <td><span className={`rank rank-${i < 3 ? i + 1 : 'n'}`}>{i + 1}</span></td>
                  <td>
                    <div className="team-cell">
                      <span className="mono" aria-hidden="true">{t.name.slice(0, 2).toUpperCase()}</span>
                      <div>
                        <Link to={`/teams/${t.slug}`} className="entity-link">{t.name}</Link>
                        <small className="sub">{t.cafe_name}</small>
                      </div>
                    </div>
                  </td>
                  <td className="secondary hide-sm">{t.city}</td>
                  <td className="num win">{t.wins}</td>
                  <td className="num loss">{t.losses}</td>
                  <td className="hide-sm">
                    <div className="wr" aria-label={`${wr} percent win rate`}>
                      <span className="wr-track"><span className="wr-bar" style={{ width: `${wr}%` }} /></span>
                      <span>{wr}%</span>
                    </div>
                  </td>
                  <td className="pts">{t.points}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {standings.length === 0 && <div className="empty">No standings yet.</div>}
      </div>
    </div>
  );
}
