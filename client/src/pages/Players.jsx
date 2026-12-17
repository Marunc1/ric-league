import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useI18n } from '../I18n';

const ROLES = ['', 'top', 'jungle', 'mid', 'adc', 'support'];

export default function Players() {
  const { t } = useI18n();
  const [players, setPlayers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => {
    const q = roleFilter ? { role: roleFilter } : {};
    api.players.list(q).then(setPlayers).catch(() => {});
  }, [roleFilter]);

  const filtered = players.filter(p =>
    p.summoner_name.toLowerCase().includes(search.toLowerCase()) ||
    p.team_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.cafe_city?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">{t('players.registered', { n: players.length })}</p>
        <h1 className="page-title">{t('players.title')}</h1>
        <p className="page-subtitle">{t('players.sub')}</p>
      </header>
      <div className="toolbar">
        <label className="sr-only" htmlFor="player-search">{t('players.search')}</label>
        <input id="player-search" type="search" placeholder={t('players.search')} value={search} onChange={e => setSearch(e.target.value)} className="input search-input" />
        <div className="segmented" role="group" aria-label={t('players.filter')}>
          {ROLES.map(r => (
            <button key={r || 'all'} type="button" aria-pressed={roleFilter === r} onClick={() => setRoleFilter(r)}>
              {r ? t('role.' + r) : t('role.all')}
            </button>
          ))}
        </div>
      </div>
      <div className="panel-grid cols-3-lg cols-2">
        {filtered.map(p => (
          <Link key={p.id} to={`/players/${p.id}`} className="card card-pad card-interactive">
            <div className="roster-link">
              <div>
                <h2 style={{ fontSize: '1.15rem', textTransform: 'none' }}>{p.summoner_name}</h2>
                {p.riot_id && <p className="sub">{p.riot_id}</p>}
              </div>
              <span className="badge badge-cyan">{p.role ? t('role.' + p.role) : t('role.na')}</span>
            </div>
            <p className="secondary" style={{ margin: '0.55rem 0', fontSize: '0.92rem' }}>{p.team_name || t('players.noTeam')}{p.cafe_city ? ` · ${p.cafe_city}` : ''}</p>
            <div className="record">
              <span className="muted">{p.rank}</span>
              <span className="win">{p.wins}{t('common.w')}</span>
              <span className="loss">{p.losses}L</span>
              {p.mvp_points > 0 && <span className="gold">{p.mvp_points} MVP</span>}
            </div>
          </Link>
        ))}
      </div>
      {filtered.length === 0 && <div className="card empty">{t('players.empty')}</div>}
    </div>
  );
}
