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
    <div className="animate-slide-up">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-ric-gold">Admin Dashboard</h1>
        <button onClick={loadAll} className="px-4 py-2 bg-ric-card border border-ric-border rounded-lg text-xs hover:border-ric-gold transition">Refresh</button>
      </div>
      {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg p-3 mb-4">{error}</div>}

      <div className="flex gap-1 mb-6 overflow-x-auto pb-2">
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition capitalize ${tab === t ? 'bg-ric-gold text-black' : 'bg-ric-card border border-ric-border text-gray-400 hover:text-white'}`}>{t}</button>
        ))}
      </div>

      {tab === 'overview' && stats && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {[
              { l: 'Cities', v: stats.cities, c: 'text-ric-blue' }, { l: 'Cafes', v: stats.cafes, c: 'text-ric-gold' },
              { l: 'Teams', v: stats.teams, c: 'text-green-400' }, { l: 'Players', v: stats.players, c: 'text-purple-400' },
              { l: 'Matches', v: stats.matches, c: 'text-white' }, { l: 'Live', v: stats.liveMatches, c: 'text-red-400' },
            ].map(s => <div key={s.l} className="bg-ric-card border border-ric-border rounded-xl p-3 text-center"><div className={`text-2xl font-black ${s.c}`}>{s.v}</div><div className="text-[10px] text-gray-500">{s.l}</div></div>)}
          </div>
          <div className="bg-ric-card border border-ric-border rounded-xl p-4">
            <h3 className="font-bold mb-3 text-sm">Pending Teams</h3>
            {teams.filter(t => t.status === 'pending').length === 0 && <p className="text-xs text-gray-500">None</p>}
            {teams.filter(t => t.status === 'pending').map(t => (
              <div key={t.id} className="flex items-center justify-between py-2 border-b border-ric-border last:border-0">
                <span className="text-sm">{t.name} <span className="text-xs text-gray-500">({t.cafe_name})</span></span>
                <div className="flex gap-2">
                  <button onClick={() => approve(t.id)} className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">Approve</button>
                  <button onClick={() => reject(t.id)} className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs">Reject</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'cafes' && (
        <div className="space-y-2">{cafes.map(c => (
          <div key={c.id} className="bg-ric-card border border-ric-border rounded-xl p-4 flex items-center justify-between">
            <div><span className="font-bold">{c.name}</span><span className="text-xs text-gray-500 ml-2">{c.city}</span></div>
            <div className="flex items-center gap-3">
              <span className={`text-xs ${c.is_active ? 'text-green-400' : 'text-red-400'}`}>{c.is_active ? 'Active' : 'Inactive'}</span>
              <button onClick={() => toggleCafe(c.id)} className="px-3 py-1 bg-ric-bg border border-ric-border rounded text-xs">{c.is_active ? 'Disable' : 'Enable'}</button>
            </div>
          </div>
        ))}</div>
      )}

      {tab === 'teams' && (
        <div className="space-y-2">{['pending', 'approved', 'rejected'].map(st => {
          const f = teams.filter(t => t.status === st);
          if (!f.length) return null;
          return <div key={st}><h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">{st} ({f.length})</h3>
            {f.map(t => <div key={t.id} className="bg-ric-card border border-ric-border rounded-xl p-3 mb-2 flex items-center justify-between">
              <span className="text-sm font-medium">{t.name} <span className="text-xs text-gray-500">{t.cafe_name} - {t.city}</span></span>
              <div className="flex gap-2">{st === 'pending' && <button onClick={() => approve(t.id)} className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">OK</button>}
                {st === 'pending' && <button onClick={() => reject(t.id)} className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs">X</button>}
                {st === 'approved' && <button onClick={() => api.teams.updateStatus(t.id, 'disqualified').then(loadAll)} className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs">DQ</button>}
              </div>
            </div>)}</div>;
        })}</div>
      )}

      {tab === 'players' && (
        <div className="bg-ric-card border border-ric-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="text-gray-500 text-xs border-b border-ric-border"><th className="text-left py-2 px-3">Player</th><th className="text-left">Team</th><th className="text-left">Role</th><th className="text-left">Rank</th><th className="text-center">W/L</th><th className="text-center">MVP</th></tr></thead>
            <tbody>{players.map(p => (
              <tr key={p.id} className="border-b border-ric-border/30 hover:bg-ric-bg/50">
                <td className="py-2 px-3"><div className="font-medium">{p.summoner_name}</div>{p.riot_id && <div className="text-[10px] text-gray-500">{p.riot_id}</div>}</td>
                <td className="text-gray-400 text-xs">{p.team_name || '-'}</td>
                <td className="text-ric-blue text-xs">{p.role}</td>
                <td className="text-xs">{p.rank}</td>
                <td className="text-center text-xs"><span className="text-green-400">{p.wins}</span>/<span className="text-red-400">{p.losses}</span></td>
                <td className="text-center text-xs text-ric-gold">{p.mvp_points}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}

      {tab === 'stages' && (
        <div className="space-y-4">
          <div className="bg-ric-card border border-ric-border rounded-xl p-4">
            <h3 className="font-bold mb-3 text-sm">Create Stage</h3>
            <CreateStageForm onCreate={async (n, t, o) => { await api.stages.create({ name: n, type: t, stageOrder: o }); loadAll(); }} />
          </div>
          {stages.map(s => (
            <div key={s.id} className="bg-ric-card border border-ric-border rounded-xl p-4 flex items-center justify-between">
              <div><span className="font-bold">{s.name}</span><span className="text-xs text-gray-500 ml-2">{s.type} | #{s.stage_order}</span><span className={`text-xs ml-2 ${s.status === 'active' ? 'text-green-400' : 'text-yellow-400'}`}>{s.status}</span></div>
              <div className="flex gap-2">
                {s.status === 'pending' && <button onClick={() => activateStage(s.id)} className="px-3 py-1 bg-ric-blue/20 text-ric-blue rounded text-xs">Activate</button>}
                <button onClick={() => genBracket(s.id)} className="px-3 py-1 bg-ric-gold/20 text-ric-gold rounded text-xs">Generate Bracket</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'matches' && (
        <div className="space-y-2">
          {matches.map(m => (
            <div key={m.id} className="bg-ric-card border border-ric-border rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div className={`flex-1 text-right text-sm ${m.winner_id === m.team1_id ? 'text-green-400 font-bold' : ''}`}>{m.team1_name || 'TBD'}</div>
                <div className="text-center px-3"><span className="font-black">{m.team1_score} - {m.team2_score}</span><div className={`text-[10px] ${m.status === 'live' ? 'text-red-400 animate-pulse' : m.status === 'completed' ? 'text-green-400' : 'text-gray-500'}`}>{m.status}</div></div>
                <div className={`flex-1 text-sm ${m.winner_id === m.team2_id ? 'text-green-400 font-bold' : ''}`}>{m.team2_name || 'TBD'}</div>
              </div>
              <div className="flex gap-2 ml-3">
                {m.status === 'pending' && m.team1_id && m.team2_id && <button onClick={() => startMatch(m.id)} className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs">Start</button>}
                {m.status === 'live' && <ScoreEditor match={m} onSave={saveScore} />}
              </div>
            </div>
          ))}
          {matches.length === 0 && <p className="text-gray-500 text-center text-sm">No matches.</p>}
        </div>
      )}

      {tab === 'news' && (
        <div className="space-y-4">
          <div className="bg-ric-card border border-ric-border rounded-xl p-4">
            <h3 className="font-bold mb-3 text-sm">Publish News</h3>
            <NewsForm onPublish={addNews} />
          </div>
          {newsList.map(n => (
            <div key={n.id} className="bg-ric-card border border-ric-border rounded-xl p-4">
              <div className="text-xs text-gray-500">{new Date(n.created_at).toLocaleDateString('ro-RO')} {n.is_featured ? '• FEATURED' : ''}</div>
              <div className="font-bold">{n.title}</div>
              <div className="text-sm text-gray-400 line-clamp-2">{n.content}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'settings' && stats && (
        <div className="bg-ric-card border border-ric-border rounded-xl p-6">
          <h3 className="font-bold mb-4">Tournament Settings</h3>
          <div className="space-y-4 max-w-md">
            <div><label className="block text-xs text-gray-500 mb-1">Status</label>
              <select value={stats.tournament.status} onChange={e => updateInfo('status', e.target.value)} className="bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm">
                <option value="registration">Registration Open</option>
                <option value="groups">Group Stage</option>
                <option value="knockout">Playoffs</option>
                <option value="final">Finals</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div><label className="block text-xs text-gray-500 mb-1">Season</label><input type="number" defaultValue={stats.tournament.season} onBlur={e => updateInfo('season', e.target.value)} className="w-20 bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" /></div>
            <div><label className="block text-xs text-gray-500 mb-1">Final City</label><input type="text" defaultValue={stats.tournament.final_city} onBlur={e => updateInfo('final_city', e.target.value)} className="w-full bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" /></div>
            <div><label className="block text-xs text-gray-500 mb-1">Final Venue</label><input type="text" defaultValue={stats.tournament.final_venue} onBlur={e => updateInfo('final_venue', e.target.value)} className="w-full bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" /></div>
            <div><label className="block text-xs text-gray-500 mb-1">Max Teams / Cafe</label><input type="number" defaultValue={stats.tournament.max_teams_per_cafe} onBlur={e => updateInfo('max_teams_per_cafe', e.target.value)} className="w-20 bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" min="1" /></div>
          </div>
        </div>
      )}
    </div>
  );
}

function CreateStageForm({ onCreate }) {
  const [name, setName] = useState(''); const [type, setType] = useState('regional_qualifier'); const [order, setOrder] = useState(1);
  const types = [{ v: 'local_qualifier', l: 'Local' }, { v: 'regional_qualifier', l: 'Regional' }, { v: 'knockout', l: 'Playoffs' }, { v: 'finals', l: 'Finals' }];
  return (
    <form onSubmit={e => { e.preventDefault(); onCreate(name, type, order); setName(''); }} className="flex flex-wrap gap-2 items-end">
      <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" required />
      <select value={type} onChange={e => setType(e.target.value)} className="bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm">{types.map(t => <option key={t.v} value={t.v}>{t.l}</option>)}</select>
      <input type="number" value={order} onChange={e => setOrder(+e.target.value)} className="w-16 bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" min="1" />
      <button type="submit" className="px-4 py-2 bg-ric-gold text-black font-bold rounded-lg text-sm">Create</button>
    </form>
  );
}

function ScoreEditor({ match, onSave }) {
  const [s1, setS1] = useState(match.team1_score); const [s2, setS2] = useState(match.team2_score);
  return (
    <div className="flex items-center gap-1">
      <input type="number" value={s1} onChange={e => setS1(+e.target.value)} className="w-10 bg-ric-bg border border-ric-border rounded px-1 py-1 text-white text-xs text-center" min="0" />
      <span className="text-gray-500 text-xs">-</span>
      <input type="number" value={s2} onChange={e => setS2(+e.target.value)} className="w-10 bg-ric-bg border border-ric-border rounded px-1 py-1 text-white text-xs text-center" min="0" />
      <button onClick={() => onSave(match.id, s1, s2)} className="px-2 py-1 bg-ric-gold text-black rounded text-xs font-bold">Save</button>
    </div>
  );
}

function NewsForm({ onPublish }) {
  const [title, setTitle] = useState(''); const [content, setContent] = useState('');
  return (
    <form onSubmit={e => { e.preventDefault(); onPublish(title, content); setTitle(''); setContent(''); }} className="space-y-3">
      <input type="text" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" required />
      <textarea placeholder="Content..." value={content} onChange={e => setContent(e.target.value)} className="w-full bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm h-24 resize-none" required />
      <button type="submit" className="px-4 py-2 bg-ric-gold text-black font-bold rounded-lg text-sm">Publish</button>
    </form>
  );
}
