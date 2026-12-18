import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../App';
import { socket, connectSocket } from '../socket';
import { useI18n } from '../I18n';
import { formatDate, formatNumber } from '../i18n';

const TAB_KEYS = {
  overview: 'admin.overview', cafes: 'admin.cafes', teams: 'admin.teams', players: 'admin.players',
  stages: 'admin.stages', matches: 'admin.matches', news: 'admin.news', settings: 'admin.settings',
};

const STAGE_TYPES = {
  local_qualifier: 'admin.typeLocal',
  regional_qualifier: 'admin.typeRegional',
  knockout: 'admin.typePlayoffs',
  finals: 'admin.typeFinals',
};

function stageTypeLabel(type, t) {
  return STAGE_TYPES[type] ? t(STAGE_TYPES[type]) : type;
}

function statusLabel(status, t) {
  const key = status === 'completed' ? 'status.completedEvent' : 'status.' + status;
  const value = t(key);
  return value === key ? status : value;
}

export default function AdminDashboard() {
  const { t, lang } = useI18n();
  const { auth } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [cafes, setCafes] = useState([]);
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [stages, setStages] = useState([]);
  const [matches, setMatches] = useState([]);
  const [newsList, setNewsList] = useState([]);
  const [error, setError] = useState('');
  const loadSeq = useRef(0);

  const loadTab = useCallback(async (name) => {
    const seq = loadSeq.current + 1;
    loadSeq.current = seq;
    setError('');
    try {
      if (name === 'overview' || name === 'settings') {
        const nextStats = await api.stats();
        if (seq !== loadSeq.current) return;
        setStats(nextStats);
        if (name === 'overview') {
          const nextTeams = await api.teams.list({});
          if (seq !== loadSeq.current) return;
          setTeams(nextTeams);
        }
      } else if (name === 'cafes') {
        const next = await api.cafes.list();
        if (seq !== loadSeq.current) return;
        setCafes(next);
      } else if (name === 'teams') {
        const next = await api.teams.list({});
        if (seq !== loadSeq.current) return;
        setTeams(next);
      } else if (name === 'players') {
        const next = await api.players.list();
        if (seq !== loadSeq.current) return;
        setPlayers(next);
      } else if (name === 'stages') {
        const next = await api.stages.list();
        if (seq !== loadSeq.current) return;
        setStages(next);
      } else if (name === 'matches') {
        const next = await api.matches.list({});
        if (seq !== loadSeq.current) return;
        setMatches(next);
      } else if (name === 'news') {
        const next = await api.news.list();
        if (seq !== loadSeq.current) return;
        setNewsList(next);
      }
    } catch (err) {
      if (seq === loadSeq.current) setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (!auth || auth.role !== 'admin') { navigate('/admin/login'); return undefined; }
    connectSocket();
    loadTab(tab);
    const onRegistered = () => { loadTab(tab); };
    socket.on('team:registered', onRegistered);
    return () => { socket.off('team:registered', onRegistered); };
  }, [auth, tab, loadTab, navigate]);

  const approve = async (id) => { await api.teams.updateStatus(id, 'approved'); loadTab(tab); };
  const reject = async (id) => { await api.teams.updateStatus(id, 'rejected'); loadTab(tab); };
  const toggleCafe = async (id) => { await api.cafes.toggle(id); loadTab(tab); };
  const startMatch = async (id) => { await api.matches.start(id); loadTab(tab); };
  const saveScore = async (id, s1, s2) => { await api.matches.score(id, s1, s2); loadTab(tab); };
  const activateStage = async (id) => { await api.stages.activate(id); loadTab(tab); };
  const genBracket = async (id) => { await api.stages.generateBracket(id); loadTab(tab); };

  const addNews = async (title, content) => {
    if (!title || !content) return;
    await api.news.create({ title, content }); loadTab(tab);
  };

  const addSchedule = async (event_name, event_type, city, date, time) => {
    if (!event_name || !date) return;
    await api.schedule.create({ event_name, event_type, city, date, time }); loadTab(tab);
  };

  const updateInfo = async (key, value) => { await api.updateInfo({ [key]: value }); loadTab(tab); };

  if (!auth || auth.role !== 'admin') return null;

  const tabs = ['overview', 'cafes', 'teams', 'players', 'stages', 'matches', 'news', 'settings'];

  return (
    <div className="rise">
      <div className="page-actions">
        <div>
          <p className="eyebrow">{t('admin.ops')}</p>
          <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', textTransform: 'uppercase' }} className="gold">{t('admin.dash')}</h1>
        </div>
        <button type="button" onClick={() => loadTab(tab)} className="btn btn-secondary btn-sm">{t('common.refresh')}</button>
      </div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="tab-bar" role="tablist" aria-label={t('admin.sections')}>
        {tabs.map(name => (
          <button key={name} type="button" role="tab" id={`tab-${name}`} aria-selected={tab === name} aria-controls={`panel-${name}`} onClick={() => setTab(name)} className="tab">{t(TAB_KEYS[name])}</button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'overview' && stats && (
          <div className="stack-lg">
            <section className="card stat-grid cols-6">
              {[
                { l: t('common.cities'), v: stats.cities, tone: 'cyan' }, { l: t('common.cafes'), v: stats.cafes, tone: 'gold' },
                { l: t('common.teams'), v: stats.teams, tone: 'win' }, { l: t('common.players'), v: stats.players, tone: 'violet' },
                { l: t('common.matches'), v: stats.matches, tone: '' }, { l: t('common.live'), v: stats.liveMatches, tone: 'live' },
              ].map(s => (
                <div key={s.l} className={`stat stat-${s.tone}`}>
                  <div className="stat-value">{formatNumber(s.v, lang)}</div>
                  <div className="stat-label">{s.l}</div>
                </div>
              ))}
            </section>
            <section className="card card-pad-lg">
              <h2 style={{ fontSize: '1.2rem', textTransform: 'uppercase', marginBottom: '0.75rem' }}>{t('admin.pending')}</h2>
              {teams.filter(team => team.status === 'pending').length === 0 && <p className="secondary">{t('common.none')}</p>}
              {teams.filter(team => team.status === 'pending').map(team => (
                <div key={team.id} className="roster-link" style={{ padding: '0.7rem 0', borderBottom: '1px solid var(--color-border)' }}>
                  <span>{team.name} <span className="muted">({team.cafe_name})</span></span>
                  <div className="inline-actions">
                  <button type="button" onClick={() => approve(team.id)} className="btn btn-sm" style={{ background: 'rgb(var(--win-rgb) / 0.16)', color: 'var(--color-win)' }}>{t('admin.approve')}</button>
                  <button type="button" onClick={() => reject(team.id)} className="btn btn-sm" style={{ background: 'rgb(var(--loss-rgb) / 0.16)', color: 'var(--color-loss)' }}>{t('admin.reject')}</button>
                  </div>
                </div>
              ))}
            </section>
          </div>
        )}

        {tab === 'cafes' && (
          <div className="stack">
            {cafes.map(c => (
              <article key={c.id} className="card card-pad roster-link">
                <div><strong>{c.name}</strong> <span className="muted">{c.city}</span></div>
                <div className="inline-actions">
                  <span className={c.is_active ? 'win' : 'loss'}>{c.is_active ? t('admin.active') : t('admin.inactive')}</span>
                  <button type="button" onClick={() => toggleCafe(c.id)} className="btn btn-secondary btn-sm">{c.is_active ? t('admin.disable') : t('admin.enable')}</button>
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === 'teams' && (
          <div className="stack-lg">
            {['pending', 'approved', 'rejected'].map(st => {
              const f = teams.filter(team => team.status === st);
              if (!f.length) return null;
              return (
                <section key={st}>
                  <h2 className="eyebrow" style={{ marginBottom: '0.6rem' }}>{t('status.' + st)} ({formatNumber(f.length, lang)})</h2>
                  <div className="stack">
                    {f.map(team => (
                      <article key={team.id} className="card card-pad roster-link">
                        <span>{team.name} <span className="muted">{team.cafe_name} — {team.city}</span></span>
                        <div className="inline-actions">
                          {st === 'pending' && <button type="button" onClick={() => approve(team.id)} className="btn btn-sm" style={{ background: 'rgb(var(--win-rgb) / 0.16)', color: 'var(--color-win)' }}>{t('admin.approve')}</button>}
                          {st === 'pending' && <button type="button" onClick={() => reject(team.id)} className="btn btn-sm" style={{ background: 'rgb(var(--loss-rgb) / 0.16)', color: 'var(--color-loss)' }}>{t('admin.reject')}</button>}
                          {st === 'approved' && <button type="button" onClick={() => api.teams.updateStatus(team.id, 'disqualified').then(() => loadTab(tab))} className="btn btn-sm" style={{ background: 'rgb(var(--loss-rgb) / 0.16)', color: 'var(--color-loss)' }}>{t('status.disqualified')}</button>}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {tab === 'players' && (
          <div className="card table-wrap">
            <table className="data-table wide">
              <caption className="sr-only">{t('admin.caption')}</caption>
              <thead>
                <tr>
                  <th scope="col">{t('admin.player')}</th>
                  <th scope="col">{t('admin.team')}</th>
                  <th scope="col">{t('admin.role')}</th>
                  <th scope="col">{t('admin.rank')}</th>
                  <th scope="col" className="num">{t('admin.wl')}</th>
                  <th scope="col" className="num">{t('player.mvp')}</th>
                </tr>
              </thead>
              <tbody>
                {players.map(p => (
                  <tr key={p.id}>
                    <td><div style={{ fontWeight: 700 }}>{p.summoner_name}</div>{p.riot_id && <div className="sub">{p.riot_id}</div>}</td>
                    <td className="secondary">{p.team_name || '—'}</td>
                    <td><span className="badge badge-cyan">{p.role ? t('role.' + p.role) : t('role.na')}</span></td>
                    <td>{p.rank}</td>
                    <td className="num"><span className="win">{formatNumber(p.wins, lang)}</span>/<span className="loss">{formatNumber(p.losses, lang)}</span></td>
                    <td className="num gold">{formatNumber(p.mvp_points, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'stages' && (
          <div className="stack">
            <section className="card card-pad-lg">
              <h2 style={{ fontSize: '1.15rem', textTransform: 'uppercase', marginBottom: '0.8rem' }}>{t('admin.createStage')}</h2>
              <CreateStageForm onCreate={async (n, stageType, o) => { await api.stages.create({ name: n, type: stageType, stageOrder: o }); loadTab(tab); }} />
            </section>
            {stages.map(s => (
              <article key={s.id} className="card card-pad roster-link">
                <div>
                  <strong>{s.name}</strong>
                  <span className="muted"> {stageTypeLabel(s.type, t)} · #{formatNumber(s.stage_order, lang)}</span>
                  <span className={`badge ${s.status === 'active' ? 'badge-win' : 'badge-warn'}`} style={{ marginLeft: '0.5rem' }}>{statusLabel(s.status, t)}</span>
                </div>
                <div className="inline-actions">
                  {s.status === 'pending' && <button type="button" onClick={() => activateStage(s.id)} className="btn btn-sm" style={{ background: 'rgb(var(--cyan-rgb) / 0.14)', color: 'var(--color-cyan)' }}>{t('admin.activate')}</button>}
                  <button type="button" onClick={() => genBracket(s.id)} className="btn btn-sm" style={{ background: 'rgb(var(--gold-rgb) / 0.16)', color: 'var(--color-gold)' }}>{t('admin.genBracket')}</button>
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === 'matches' && (
          <div className="stack">
            {matches.map(m => (
              <article key={m.id} className="card card-pad match-admin">
                <div className="scoreline">
                  <span className="side" style={{ fontWeight: m.winner_id && m.winner_id === m.team1_id ? 750 : 500, color: m.winner_id && m.winner_id === m.team1_id ? 'var(--color-win)' : undefined }}>{m.team1_name || t('admin.tbd')}</span>
                  <span className="score">{formatNumber(m.team1_score, lang)} – {formatNumber(m.team2_score, lang)}</span>
                  <span className="side right" style={{ fontWeight: m.winner_id && m.winner_id === m.team2_id ? 750 : 500, color: m.winner_id && m.winner_id === m.team2_id ? 'var(--color-win)' : undefined }}>{m.team2_name || t('admin.tbd')}</span>
                  <span className={`badge ${m.status === 'live' ? 'badge-live' : m.status === 'completed' ? 'badge-win' : 'badge-muted'}`}>{statusLabel(m.status, t)}</span>
                </div>
                <div className="inline-actions">
                  {m.status === 'pending' && m.team1_id && m.team2_id && <button type="button" onClick={() => startMatch(m.id)} className="btn btn-sm" style={{ background: 'rgb(var(--live-rgb) / 0.16)', color: 'var(--color-live)' }}>{t('admin.start')}</button>}
                  {m.status === 'live' && <ScoreEditor match={m} onSave={saveScore} />}
                </div>
              </article>
            ))}
            {matches.length === 0 && <p className="card empty">{t('admin.noMatches')}</p>}
          </div>
        )}

        {tab === 'news' && (
          <div className="stack">
            <section className="card card-pad-lg">
              <h2 style={{ fontSize: '1.15rem', textTransform: 'uppercase', marginBottom: '0.8rem' }}>{t('admin.publish')}</h2>
              <NewsForm onPublish={addNews} />
            </section>
            {newsList.map(n => (
              <article key={n.id} className="card card-pad news-card">
                <div className="muted" style={{ fontSize: '0.85rem' }}>
                  {formatDate(n.created_at, lang)} {n.is_featured ? `· ${t('admin.featured')}` : ''}
                </div>
                <h3>{n.title}</h3>
                <p className="line-clamp-2">{n.content}</p>
              </article>
            ))}
          </div>
        )}

        {tab === 'settings' && stats && (
          <section className="card card-pad-lg" style={{ maxWidth: '32rem' }}>
            <h2 style={{ fontSize: '1.3rem', textTransform: 'uppercase', marginBottom: '1rem' }}>{t('admin.settingsTitle')}</h2>
            <div className="form-grid">
              <div className="field">
                <label className="field-label" htmlFor="set-status">{t('admin.status')}</label>
                <select id="set-status" value={stats.tournament.status} onChange={e => updateInfo('status', e.target.value)} className="input select">
                <option value="registration">{t('admin.regOpen')}</option>
                <option value="groups">{t('admin.groupStage')}</option>
                <option value="knockout">{t('admin.playoffs')}</option>
                <option value="final">{t('admin.finals')}</option>
                <option value="completed">{t('admin.done')}</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="set-season">{t('home.season')}</label>
                <input id="set-season" type="number" defaultValue={stats.tournament.season} onBlur={e => updateInfo('season', e.target.value)} className="input" style={{ maxWidth: '8rem' }} />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="set-city">{t('admin.finalCity')}</label>
                <input id="set-city" type="text" defaultValue={stats.tournament.final_city} onBlur={e => updateInfo('final_city', e.target.value)} className="input" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="set-venue">{t('admin.finalVenue')}</label>
                <input id="set-venue" type="text" defaultValue={stats.tournament.final_venue} onBlur={e => updateInfo('final_venue', e.target.value)} className="input" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="set-max">{t('admin.maxTeams')}</label>
                <input id="set-max" type="number" defaultValue={stats.tournament.max_teams_per_cafe} onBlur={e => updateInfo('max_teams_per_cafe', e.target.value)} className="input" style={{ maxWidth: '8rem' }} min="1" />
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function CreateStageForm({ onCreate }) {
  const { t } = useI18n();
  const [name, setName] = useState(''); const [type, setType] = useState('regional_qualifier'); const [order, setOrder] = useState(1);
  const types = [{ v: 'local_qualifier', k: 'admin.typeLocal' }, { v: 'regional_qualifier', k: 'admin.typeRegional' }, { v: 'knockout', k: 'admin.typePlayoffs' }, { v: 'finals', k: 'admin.typeFinals' }];
  return (
    <form onSubmit={e => { e.preventDefault(); onCreate(name, type, order); setName(''); }} className="inline-actions">
      <label className="sr-only" htmlFor="stage-name">{t('admin.stageName')}</label>
      <input id="stage-name" type="text" placeholder={t('admin.stageName')} value={name} onChange={e => setName(e.target.value)} className="input" style={{ maxWidth: '16rem' }} required />
      <label className="sr-only" htmlFor="stage-type">{t('admin.stageType')}</label>
      <select id="stage-type" value={type} onChange={e => setType(e.target.value)} className="input select" style={{ maxWidth: '12rem' }}>{types.map(item => <option key={item.v} value={item.v}>{t(item.k)}</option>)}</select>
      <label className="sr-only" htmlFor="stage-order">{t('admin.order')}</label>
      <input id="stage-order" type="number" value={order} onChange={e => setOrder(+e.target.value)} className="input" style={{ maxWidth: '5rem' }} min="1" />
      <button type="submit" className="btn btn-primary btn-sm">{t('common.create')}</button>
    </form>
  );
}

function ScoreEditor({ match, onSave }) {
  const { t } = useI18n();
  const [s1, setS1] = useState(match.team1_score); const [s2, setS2] = useState(match.team2_score);
  return (
    <div className="inline-actions">
      <label className="sr-only" htmlFor={`s1-${match.id}`}>{t('admin.score1')}</label>
      <input id={`s1-${match.id}`} type="number" value={s1} onChange={e => setS1(+e.target.value)} className="input" style={{ width: '4.5rem', textAlign: 'center' }} min="0" />
      <span className="muted" aria-hidden="true">–</span>
      <label className="sr-only" htmlFor={`s2-${match.id}`}>{t('admin.score2')}</label>
      <input id={`s2-${match.id}`} type="number" value={s2} onChange={e => setS2(+e.target.value)} className="input" style={{ width: '4.5rem', textAlign: 'center' }} min="0" />
      <button type="button" onClick={() => onSave(match.id, s1, s2)} className="btn btn-primary btn-sm">{t('common.save')}</button>
    </div>
  );
}

function NewsForm({ onPublish }) {
  const { t } = useI18n();
  const [title, setTitle] = useState(''); const [content, setContent] = useState('');
  return (
    <form onSubmit={e => { e.preventDefault(); onPublish(title, content); setTitle(''); setContent(''); }} className="form-grid">
      <label className="sr-only" htmlFor="news-title">{t('admin.newsTitle')}</label>
      <input id="news-title" type="text" placeholder={t('admin.newsTitle')} value={title} onChange={e => setTitle(e.target.value)} className="input" required />
      <label className="sr-only" htmlFor="news-body">{t('admin.newsBody')}</label>
      <textarea id="news-body" placeholder={t('admin.newsBody')} value={content} onChange={e => setContent(e.target.value)} className="textarea" required />
      <button type="submit" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>{t('admin.publishBtn')}</button>
    </form>
  );
}
