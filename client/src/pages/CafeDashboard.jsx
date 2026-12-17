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
    const c = { pending: 'badge-warn', approved: 'badge-win', rejected: 'badge-loss' };
    return <span className={`badge ${c[s] || c.pending}`}>{s}</span>;
  };

  return (
    <div className="rise">
      <div className="page-actions">
        <div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.4rem)', textTransform: 'uppercase' }}>{auth.cafe.name}</h1>
          <p className="secondary">{auth.cafe.city}</p>
        </div>
        {info?.status === 'registration' && (
          <button type="button" onClick={() => setShowNewTeam(true)} className="btn btn-primary btn-sm">+ New Team</button>
        )}
      </div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {showNewTeam && (
        <section className="card card-pad-lg" style={{ marginBottom: '1.25rem', borderColor: 'rgb(var(--gold-rgb) / 0.5)' }}>
          <h2 className="gold" style={{ fontSize: '1.4rem', textTransform: 'uppercase', marginBottom: '1rem' }}>New Team</h2>
          <form onSubmit={createTeam} className="form-grid">
            <div className="form-row cols-2">
              <div className="field">
                <label className="field-label" htmlFor="team-name">Team Name *</label>
                <input id="team-name" type="text" value={newTeam.name} onChange={e => setNewTeam(p => ({ ...p, name: e.target.value }))} className="input" required />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="captain-name">Captain *</label>
                <input id="captain-name" type="text" value={newTeam.captainName} onChange={e => setNewTeam(p => ({ ...p, captainName: e.target.value }))} className="input" required />
              </div>
            </div>
            <div className="form-row cols-3">
              <div className="field">
                <label className="field-label" htmlFor="captain-email">Captain Email *</label>
                <input id="captain-email" type="email" value={newTeam.captainEmail} onChange={e => setNewTeam(p => ({ ...p, captainEmail: e.target.value }))} className="input" required />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="coach-name">Coach</label>
                <input id="coach-name" type="text" value={newTeam.coachName} onChange={e => setNewTeam(p => ({ ...p, coachName: e.target.value }))} className="input" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="coach-email">Coach Email</label>
                <input id="coach-email" type="email" value={newTeam.coachEmail} onChange={e => setNewTeam(p => ({ ...p, coachEmail: e.target.value }))} className="input" />
              </div>
            </div>

            <div>
              <div className="roster-link" style={{ marginBottom: '0.6rem' }}>
                <span className="field-label">Roster ({players.length}/7)</span>
                <button type="button" onClick={addPlayerForm} className="text-link">+ Add Player</button>
              </div>
              {players.map((p, i) => (
                <div key={i} className="roster-row">
                  <label className="sr-only" htmlFor={`summoner-${i}`}>Summoner name</label>
                  <input id={`summoner-${i}`} type="text" placeholder="Summoner Name" value={p.summonerName} onChange={e => updatePlayer(i, 'summonerName', e.target.value)} className="input" />
                  <label className="sr-only" htmlFor={`riot-${i}`}>Riot ID</label>
                  <input id={`riot-${i}`} type="text" placeholder="Riot ID" value={p.riotId} onChange={e => updatePlayer(i, 'riotId', e.target.value)} className="input" />
                  <label className="sr-only" htmlFor={`role-${i}`}>Role</label>
                  <select id={`role-${i}`} value={p.role} onChange={e => updatePlayer(i, 'role', e.target.value)} className="input select">
                    {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                  </select>
                  <label className="sr-only" htmlFor={`rank-${i}`}>Rank</label>
                  <select id={`rank-${i}`} value={p.rank} onChange={e => updatePlayer(i, 'rank', e.target.value)} className="input select">
                    {RANKS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <button type="button" onClick={() => removePlayer(i)} className="btn btn-ghost btn-sm btn-danger" aria-label={`Remove player ${i + 1}`}>Remove</button>
                </div>
              ))}
            </div>
            <div className="inline-actions">
              <button type="submit" className="btn btn-primary btn-sm">Create Team</button>
              <button type="button" onClick={() => { setShowNewTeam(false); setPlayers([]); }} className="btn btn-secondary btn-sm">Cancel</button>
            </div>
          </form>
        </section>
      )}

      <div className="stack">
        {teams.length === 0 && <div className="card empty">No teams yet.</div>}
        {teams.map(t => (
          <article key={t.id} className="card card-pad roster-link">
            <div>
              <div className="inline-actions">
                <strong>{t.name}</strong>
                {statusBadge(t.status)}
              </div>
              <p className="sub" style={{ marginTop: '0.25rem' }}>Captain: {t.captain_name} · {t.city}</p>
            </div>
            <div className="record">
              <span className="win">{t.wins}W</span>
              <span className="loss">{t.losses}L</span>
              <span className="muted">{t.points} pts</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
