import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../App';

const ROLES = ['top', 'jungle', 'mid', 'adc', 'support'];
const ROLE_LABELS = { top: 'Top', jungle: 'Jungle', mid: 'Mid', adc: 'ADC', support: 'Support' };
const RANKS = ['Unranked','Iron','Bronze','Silver','Gold','Platinum','Emerald','Diamond','Master','Grandmaster','Challenger'];

export default function CafeDashboard() {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [info, setInfo] = useState(null);
  const [showNewTeam, setShowNewTeam] = useState(false);
  const [newTeam, setNewTeam] = useState({ name: '', captainName: '', captainEmail: '', coachName: '', coachEmail: '' });
  const [players, setPlayers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!auth || auth.role !== 'cafe') { navigate('/cafe/login'); return; }
    api.teams.list({ cafe_id: auth.cafe.id }).then(setTeams).catch(() => {});
    api.info().then(setInfo).catch(() => {});
  }, [auth]);

  const createTeam = async (e) => {
    e.preventDefault(); setError('');
    try {
      await api.teams.create({ ...newTeam, players: players.map((p, i) => ({ ...p, role: p.role || ROLES[i] })) });
      setShowNewTeam(false); setNewTeam({ name: '', captainName: '', captainEmail: '', coachName: '', coachEmail: '' }); setPlayers([]);
      api.teams.list({ cafe_id: auth.cafe.id }).then(setTeams).catch(() => {});
    } catch (err) { setError(err.message); }
  };

  const addPlayerForm = () => { if (players.length < 7) setPlayers([...players, { summonerName: '', riotId: '', role: ROLES[players.length] || '', rank: 'Unranked' }]); };
  const updatePlayer = (i, f, v) => setPlayers(p => p.map((pl, idx) => idx === i ? { ...pl, [f]: v } : pl));
  const removePlayer = (i) => setPlayers(p => p.filter((_, idx) => idx !== i));

  if (!auth || auth.role !== 'cafe') return null;

  const statusBadge = (s) => {
    const c = { pending: 'bg-yellow-500/20 text-yellow-400', approved: 'bg-green-500/20 text-green-400', rejected: 'bg-red-500/20 text-red-400' };
    return <span className={`text-[10px] px-2 py-0.5 rounded-full ${c[s] || c.pending}`}>{s}</span>;
  };

  return (
    <div className="animate-slide-up">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">{auth.cafe.name}</h1><p className="text-sm text-gray-500">{auth.cafe.city}</p></div>
        {info?.status === 'registration' && <button onClick={() => setShowNewTeam(true)} className="px-4 py-2 bg-gradient-to-r from-ric-gold to-ric-darkGold text-black font-bold rounded-lg text-sm">+ New Team</button>}
      </div>
      {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg p-3 mb-4">{error}</div>}

      {showNewTeam && (
        <div className="bg-ric-card border border-ric-gold/50 rounded-xl p-6 mb-6">
          <h2 className="text-lg font-bold mb-4 text-ric-gold">New Team</h2>
          <form onSubmit={createTeam} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-xs text-gray-400 mb-1">Team Name *</label><input type="text" value={newTeam.name} onChange={e => setNewTeam(p => ({ ...p, name: e.target.value }))} className="w-full bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" required /></div>
              <div><label className="block text-xs text-gray-400 mb-1">Captain *</label><input type="text" value={newTeam.captainName} onChange={e => setNewTeam(p => ({ ...p, captainName: e.target.value }))} className="w-full bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" required /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><label className="block text-xs text-gray-400 mb-1">Captain Email *</label><input type="email" value={newTeam.captainEmail} onChange={e => setNewTeam(p => ({ ...p, captainEmail: e.target.value }))} className="w-full bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" required /></div>
              <div><label className="block text-xs text-gray-400 mb-1">Coach</label><input type="text" value={newTeam.coachName} onChange={e => setNewTeam(p => ({ ...p, coachName: e.target.value }))} className="w-full bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              <div><label className="block text-xs text-gray-400 mb-1">Coach Email</label><input type="email" value={newTeam.coachEmail} onChange={e => setNewTeam(p => ({ ...p, coachEmail: e.target.value }))} className="w-full bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" /></div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2"><span className="text-xs text-gray-400">Roster ({players.length}/7)</span><button type="button" onClick={addPlayerForm} className="text-xs text-ric-gold hover:underline">+ Add Player</button></div>
              {players.map((p, i) => (
                <div key={i} className="flex gap-2 items-center mb-2">
                  <input type="text" placeholder="Summoner Name" value={p.summonerName} onChange={e => updatePlayer(i, 'summonerName', e.target.value)} className="flex-1 bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" />
                  <input type="text" placeholder="Riot ID" value={p.riotId} onChange={e => updatePlayer(i, 'riotId', e.target.value)} className="w-32 bg-ric-bg border border-ric-border rounded-lg px-3 py-2 text-white text-sm" />
                  <select value={p.role} onChange={e => updatePlayer(i, 'role', e.target.value)} className="bg-ric-bg border border-ric-border rounded-lg px-2 py-2 text-white text-sm">
                    {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                  </select>
                  <select value={p.rank} onChange={e => updatePlayer(i, 'rank', e.target.value)} className="bg-ric-bg border border-ric-border rounded-lg px-2 py-2 text-white text-sm">
                    {RANKS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <button type="button" onClick={() => removePlayer(i)} className="text-red-400 hover:text-red-300 text-sm">x</button>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2 bg-gradient-to-r from-ric-gold to-ric-darkGold text-black font-bold rounded-lg text-sm">Create Team</button>
              <button type="button" onClick={() => { setShowNewTeam(false); setPlayers([]); }} className="px-6 py-2 border border-ric-border text-gray-400 rounded-lg text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {teams.length === 0 && <div className="bg-ric-card border border-ric-border rounded-xl p-8 text-center text-gray-500">No teams yet.</div>}
        {teams.map(t => (
          <div key={t.id} className="bg-ric-card border border-ric-border rounded-xl p-4 flex items-center justify-between">
            <div><span className="font-bold">{t.name}</span> {statusBadge(t.status)}<div className="text-xs text-gray-500">Captain: {t.captain_name} • {t.city}</div></div>
            <div className="flex gap-4 text-xs"><span className="text-green-400">{t.wins}W</span><span className="text-red-400">{t.losses}L</span><span className="text-gray-500">{t.points}pts</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}
