import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../App';
import { socket, connectSocket } from '../socket';

export default function AdminDashboard() {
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

  useEffect(() => {
    if (!auth || auth.role !== 'admin') { navigate('/admin/login'); return; }
    connectSocket(); loadAll();
    socket.on('team:registered', loadAll);
    return () => { socket.off('team:registered'); };
  }, [auth]);

  const loadAll = async () => {
    try {
      const [s, c, t, p, st, m, n] = await Promise.all([
        api.stats(), api.cafes.list(), api.teams.list({}), api.players.list(),
        api.stages.list(), api.matches.list({}), api.news.list()
      ]);
      setStats(s); setCafes(c); setTeams(t); setPlayers(p); setStages(st); setMatches(m); setNewsList(n);
    } catch (err) { setError(err.message); }
  };

  const approve = async (id) => { await api.teams.updateStatus(id, 'approved'); loadAll(); };
  const reject = async (id) => { await api.teams.updateStatus(id, 'rejected'); loadAll(); };
  const toggleCafe = async (id) => { await api.cafes.toggle(id); loadAll(); };
  const startMatch = async (id) => { await api.matches.start(id); loadAll(); };
  const saveScore = async (id, s1, s2) => { await api.matches.score(id, s1, s2); loadAll(); };
  const activateStage = async (id) => { await api.stages.activate(id); loadAll(); };
  const genBracket = async (id) => { await api.stages.generateBracket(id); loadAll(); };

  const addNews = async (title, content) => {
    if (!title || !content) return;
    await api.news.create({ title, content }); loadAll();
  };

  const addSchedule = async (event_name, event_type, city, date, time) => {
    if (!event_name || !date) return;
    await api.schedule.create({ event_name, event_type, city, date, time }); loadAll();
  };

  const updateInfo = async (key, value) => { await api.updateInfo({ [key]: value }); loadAll(); };

  if (!auth || auth.role !== 'admin') return null;

  const tabs = ['overview', 'cafes', 'teams', 'players', 'stages', 'matches', 'news', 'settings'];

  return (
    <div className="rise">
      <div className="page-actions">
        <div>
          <p className="eyebrow">Operations</p>
          <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', textTransform: 'uppercase' }} className="gold">Admin Dashboard</h1>
        </div>
        <button type="button" onClick={loadAll} className="btn btn-secondary btn-sm">Refresh</button>
      </div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="tab-bar" role="tablist" aria-label="Admin sections">
        {tabs.map(t => (
          <button key={t} type="button" role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls={`panel-${t}`} onClick={() => setTab(t)} className="tab">{t}</button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'overview' && stats && (
          <div className="stack-lg">
            <section className="card stat-grid cols-6">
              {[
                { l: 'Cities', v: stats.cities, tone: 'cyan' }, { l: 'Cafes', v: stats.cafes, tone: 'gold' },
                { l: 'Teams', v: stats.teams, tone: 'win' }, { l: 'Players', v: stats.players, tone: 'violet' },
                { l: 'Matches', v: stats.matches, tone: '' }, { l: 'Live', v: stats.liveMatches, tone: 'live' },
              ].map(s => (
                <div key={s.l} className={`stat stat-${s.tone}`}>
                  <div className="stat-value">{s.v}</div>
                  <div className="stat-label">{s.l}</div>
                </div>
              ))}
            </section>
            <section className="card card-pad-lg">
              <h2 style={{ fontSize: '1.2rem', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Pending Teams</h2>
              {teams.filter(t => t.status === 'pending').length === 0 && <p className="secondary">None</p>}
              {teams.filter(t => t.status === 'pending').map(t => (
                <div key={t.id} className="roster-link" style={{ padding: '0.7rem 0', borderBottom: '1px solid var(--color-border)' }}>
                  <span>{t.name} <span className="muted">({t.cafe_name})</span></span>
                  <div className="inline-actions">
                    <button type="button" onClick={() => approve(t.id)} className="btn btn-sm" style={{ background: 'rgb(var(--win-rgb) / 0.16)', color: 'var(--color-win)' }}>Approve</button>
                    <button type="button" onClick={() => reject(t.id)} className="btn btn-sm" style={{ background: 'rgb(var(--loss-rgb) / 0.16)', color: 'var(--color-loss)' }}>Reject</button>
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
                  <span className={c.is_active ? 'win' : 'loss'}>{c.is_active ? 'Active' : 'Inactive'}</span>
                  <button type="button" onClick={() => toggleCafe(c.id)} className="btn btn-secondary btn-sm">{c.is_active ? 'Disable' : 'Enable'}</button>
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === 'teams' && (
          <div className="stack-lg">
            {['pending', 'approved', 'rejected'].map(st => {
              const f = teams.filter(t => t.status === st);
              if (!f.length) return null;
              return (
                <section key={st}>
                  <h2 className="eyebrow" style={{ marginBottom: '0.6rem' }}>{st} ({f.length})</h2>
                  <div className="stack">
                    {f.map(t => (
                      <article key={t.id} className="card card-pad roster-link">
                        <span>{t.name} <span className="muted">{t.cafe_name} — {t.city}</span></span>
                        <div className="inline-actions">
                          {st === 'pending' && <button type="button" onClick={() => approve(t.id)} className="btn btn-sm" style={{ background: 'rgb(var(--win-rgb) / 0.16)', color: 'var(--color-win)' }}>OK</button>}
                          {st === 'pending' && <button type="button" onClick={() => reject(t.id)} className="btn btn-sm" style={{ background: 'rgb(var(--loss-rgb) / 0.16)', color: 'var(--color-loss)' }}>X</button>}
                          {st === 'approved' && <button type="button" onClick={() => api.teams.updateStatus(t.id, 'disqualified').then(loadAll)} className="btn btn-sm" style={{ background: 'rgb(var(--loss-rgb) / 0.16)', color: 'var(--color-loss)' }}>DQ</button>}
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
              <caption className="sr-only">Registered players</caption>
              <thead>
                <tr>
                  <th scope="col">Player</th>
                  <th scope="col">Team</th>
                  <th scope="col">Role</th>
                  <th scope="col">Rank</th>
                  <th scope="col" className="num">W/L</th>
                  <th scope="col" className="num">MVP</th>
                </tr>
              </thead>
              <tbody>
                {players.map(p => (
                  <tr key={p.id}>
                    <td><div style={{ fontWeight: 700 }}>{p.summoner_name}</div>{p.riot_id && <div className="sub">{p.riot_id}</div>}</td>
                    <td className="secondary">{p.team_name || '—'}</td>
                    <td><span className="badge badge-cyan">{p.role}</span></td>
                    <td>{p.rank}</td>
                    <td className="num"><span className="win">{p.wins}</span>/<span className="loss">{p.losses}</span></td>
                    <td className="num gold">{p.mvp_points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'stages' && (
          <div className="stack">
            <section className="card card-pad-lg">
              <h2 style={{ fontSize: '1.15rem', textTransform: 'uppercase', marginBottom: '0.8rem' }}>Create Stage</h2>
              <CreateStageForm onCreate={async (n, t, o) => { await api.stages.create({ name: n, type: t, stageOrder: o }); loadAll(); }} />
            </section>
            {stages.map(s => (
              <article key={s.id} className="card card-pad roster-link">
                <div>
                  <strong>{s.name}</strong>
                  <span className="muted"> {s.type} · #{s.stage_order}</span>
                  <span className={`badge ${s.status === 'active' ? 'badge-win' : 'badge-warn'}`} style={{ marginLeft: '0.5rem' }}>{s.status}</span>
                </div>
                <div className="inline-actions">
                  {s.status === 'pending' && <button type="button" onClick={() => activateStage(s.id)} className="btn btn-sm" style={{ background: 'rgb(var(--cyan-rgb) / 0.14)', color: 'var(--color-cyan)' }}>Activate</button>}
                  <button type="button" onClick={() => genBracket(s.id)} className="btn btn-sm" style={{ background: 'rgb(var(--gold-rgb) / 0.16)', color: 'var(--color-gold)' }}>Generate Bracket</button>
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
                  <span className="side" style={{ fontWeight: m.winner_id && m.winner_id === m.team1_id ? 750 : 500, color: m.winner_id && m.winner_id === m.team1_id ? 'var(--color-win)' : undefined }}>{m.team1_name || 'TBD'}</span>
                  <span className="score">{m.team1_score} – {m.team2_score}</span>
                  <span className="side right" style={{ fontWeight: m.winner_id && m.winner_id === m.team2_id ? 750 : 500, color: m.winner_id && m.winner_id === m.team2_id ? 'var(--color-win)' : undefined }}>{m.team2_name || 'TBD'}</span>
                  <span className={`badge ${m.status === 'live' ? 'badge-live' : m.status === 'completed' ? 'badge-win' : 'badge-muted'}`}>{m.status}</span>
                </div>
                <div className="inline-actions">
                  {m.status === 'pending' && m.team1_id && m.team2_id && <button type="button" onClick={() => startMatch(m.id)} className="btn btn-sm" style={{ background: 'rgb(var(--live-rgb) / 0.16)', color: 'var(--color-live)' }}>Start</button>}
                  {m.status === 'live' && <ScoreEditor match={m} onSave={saveScore} />}
                </div>
              </article>
            ))}
            {matches.length === 0 && <p className="card empty">No matches.</p>}
          </div>
        )}

        {tab === 'news' && (
          <div className="stack">
            <section className="card card-pad-lg">
              <h2 style={{ fontSize: '1.15rem', textTransform: 'uppercase', marginBottom: '0.8rem' }}>Publish News</h2>
              <NewsForm onPublish={addNews} />
            </section>
            {newsList.map(n => (
              <article key={n.id} className="card card-pad news-card">
                <div className="muted" style={{ fontSize: '0.85rem' }}>
                  {new Date(n.created_at).toLocaleDateString('ro-RO')} {n.is_featured ? '· Featured' : ''}
                </div>
                <h3>{n.title}</h3>
                <p className="line-clamp-2">{n.content}</p>
              </article>
            ))}
          </div>
        )}

        {tab === 'settings' && stats && (
          <section className="card card-pad-lg" style={{ maxWidth: '32rem' }}>
            <h2 style={{ fontSize: '1.3rem', textTransform: 'uppercase', marginBottom: '1rem' }}>Tournament Settings</h2>
            <div className="form-grid">
              <div className="field">
                <label className="field-label" htmlFor="set-status">Status</label>
                <select id="set-status" value={stats.tournament.status} onChange={e => updateInfo('status', e.target.value)} className="input select">
                  <option value="registration">Registration Open</option>
                  <option value="groups">Group Stage</option>
                  <option value="knockout">Playoffs</option>
                  <option value="final">Finals</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="set-season">Season</label>
                <input id="set-season" type="number" defaultValue={stats.tournament.season} onBlur={e => updateInfo('season', e.target.value)} className="input" style={{ maxWidth: '8rem' }} />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="set-city">Final City</label>
                <input id="set-city" type="text" defaultValue={stats.tournament.final_city} onBlur={e => updateInfo('final_city', e.target.value)} className="input" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="set-venue">Final Venue</label>
                <input id="set-venue" type="text" defaultValue={stats.tournament.final_venue} onBlur={e => updateInfo('final_venue', e.target.value)} className="input" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="set-max">Max Teams / Cafe</label>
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
  const [name, setName] = useState(''); const [type, setType] = useState('regional_qualifier'); const [order, setOrder] = useState(1);
  const types = [{ v: 'local_qualifier', l: 'Local' }, { v: 'regional_qualifier', l: 'Regional' }, { v: 'knockout', l: 'Playoffs' }, { v: 'finals', l: 'Finals' }];
  return (
    <form onSubmit={e => { e.preventDefault(); onCreate(name, type, order); setName(''); }} className="inline-actions">
      <label className="sr-only" htmlFor="stage-name">Stage name</label>
      <input id="stage-name" type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="input" style={{ maxWidth: '16rem' }} required />
      <label className="sr-only" htmlFor="stage-type">Stage type</label>
      <select id="stage-type" value={type} onChange={e => setType(e.target.value)} className="input select" style={{ maxWidth: '12rem' }}>{types.map(t => <option key={t.v} value={t.v}>{t.l}</option>)}</select>
      <label className="sr-only" htmlFor="stage-order">Order</label>
      <input id="stage-order" type="number" value={order} onChange={e => setOrder(+e.target.value)} className="input" style={{ maxWidth: '5rem' }} min="1" />
      <button type="submit" className="btn btn-primary btn-sm">Create</button>
    </form>
  );
}

function ScoreEditor({ match, onSave }) {
  const [s1, setS1] = useState(match.team1_score); const [s2, setS2] = useState(match.team2_score);
  return (
    <div className="inline-actions">
      <label className="sr-only" htmlFor={`s1-${match.id}`}>Team 1 score</label>
      <input id={`s1-${match.id}`} type="number" value={s1} onChange={e => setS1(+e.target.value)} className="input" style={{ width: '4.5rem', textAlign: 'center' }} min="0" />
      <span className="muted" aria-hidden="true">–</span>
      <label className="sr-only" htmlFor={`s2-${match.id}`}>Team 2 score</label>
      <input id={`s2-${match.id}`} type="number" value={s2} onChange={e => setS2(+e.target.value)} className="input" style={{ width: '4.5rem', textAlign: 'center' }} min="0" />
      <button type="button" onClick={() => onSave(match.id, s1, s2)} className="btn btn-primary btn-sm">Save</button>
    </div>
  );
}

function NewsForm({ onPublish }) {
  const [title, setTitle] = useState(''); const [content, setContent] = useState('');
  return (
    <form onSubmit={e => { e.preventDefault(); onPublish(title, content); setTitle(''); setContent(''); }} className="form-grid">
      <label className="sr-only" htmlFor="news-title">Title</label>
      <input id="news-title" type="text" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} className="input" required />
      <label className="sr-only" htmlFor="news-body">Content</label>
      <textarea id="news-body" placeholder="Content..." value={content} onChange={e => setContent(e.target.value)} className="textarea" required />
      <button type="submit" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>Publish</button>
    </form>
  );
}
