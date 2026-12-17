import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useI18n } from '../I18n';

export default function Teams() {
  const { t } = useI18n();
  const [teams, setTeams] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => { api.teams.list({ status: 'approved' }).then(setTeams).catch(() => {}); }, []);

  const filtered = teams.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.city.toLowerCase().includes(search.toLowerCase()) ||
    t.cafe_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">{t('teams.registered', { n: teams.length })}</p>
        <h1 className="page-title">{t('teams.title')}</h1>
        <p className="page-subtitle">{t('teams.sub')}</p>
      </header>
      <div className="toolbar">
        <label className="sr-only" htmlFor="team-search">{t('teams.search')}</label>
        <input id="team-search" type="search" placeholder={t('teams.search')} value={search} onChange={e => setSearch(e.target.value)} className="input search-input" />
      </div>
      <div className="panel-grid cols-3-lg cols-2">
        {filtered.map(team => (
          <Link key={team.id} to={`/teams/${team.slug}`} className="card card-pad card-interactive">
            <div className="identity">
              <span className="mono" aria-hidden="true">{team.name.slice(0, 2).toUpperCase()}</span>
              <div>
                <h2 style={{ fontSize: '1.15rem', textTransform: 'none' }}>{team.name}</h2>
                <p className="muted" style={{ fontSize: '0.9rem' }}>{team.city}</p>
              </div>
            </div>
            <p className="secondary" style={{ marginTop: '0.75rem', fontSize: '0.92rem' }}>{t('teams.cafe')}: {team.cafe_name}</p>
            <div className="record mt-sm">
              <span className="win">{team.wins}{t('common.w')}</span>
              <span className="loss">{team.losses}{t('common.l')}</span>
              <span className="gold">{team.points} {t('common.pts')}</span>
            </div>
          </Link>
        ))}
      </div>
      {filtered.length === 0 && <div className="card empty">{t('teams.empty')}</div>}
    </div>
  );
}
