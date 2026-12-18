import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../App';
import { useI18n } from '../I18n';

const ROLES = ['top', 'jungle', 'mid', 'adc', 'support'];
const ROLE_LABELS = { top: 'Top', jungle: 'Jungle', mid: 'Mid', adc: 'ADC', support: 'Support' };
const RANKS = ['Unranked','Iron','Bronze','Silver','Gold','Platinum','Emerald','Diamond','Master','Grandmaster','Challenger'];

export default function CafeDashboard() {
  const { t } = useI18n();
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
    let cancel = false;
    (async () => {
      try {
        const nextTeams = await api.teams.list({ cafe_id: auth.cafe.id });
        if (cancel) return;
        setTeams(nextTeams);
        const nextInfo = await api.info();
        if (!cancel) setInfo(nextInfo);
      } catch (err) { if (!cancel) setError(err.message); }
    })();
    return () => { cancel = true; };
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
    return <span className={`badge ${c[s] || c.pending}`}>{t('status.' + s)}</span>;
  };

  return (
    <div className="rise">
      <div className="page-actions">
        <div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.4rem)', textTransform: 'uppercase' }}>{auth.cafe.name}</h1>
          <p className="secondary">{auth.cafe.city}</p>
        </div>
        {info?.status === 'registration' && (
          <button type="button" onClick={() => setShowNewTeam(true)} className="btn btn-primary btn-sm">{t('dash.newTeam')}</button>
        )}
      </div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {showNewTeam && (
        <section className="card card-pad-lg" style={{ marginBottom: '1.25rem', borderColor: 'rgb(var(--gold-rgb) / 0.5)' }}>
          <h2 className="gold" style={{ fontSize: '1.4rem', textTransform: 'uppercase', marginBottom: '1rem' }}>{t('dash.teamTitle')}</h2>
          <form onSubmit={createTeam} className="form-grid">
            <div className="form-row cols-2">
              <div className="field">
                <label className="field-label" htmlFor="team-name">{t('dash.teamName')}</label>
                <input id="team-name" type="text" value={newTeam.name} onChange={e => setNewTeam(p => ({ ...p, name: e.target.value }))} className="input" required />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="captain-name">{t('dash.captain')}</label>
                <input id="captain-name" type="text" value={newTeam.captainName} onChange={e => setNewTeam(p => ({ ...p, captainName: e.target.value }))} className="input" required />
              </div>
            </div>
            <div className="form-row cols-3">
              <div className="field">
                <label className="field-label" htmlFor="captain-email">{t('dash.captainEmail')}</label>
                <input id="captain-email" type="email" value={newTeam.captainEmail} onChange={e => setNewTeam(p => ({ ...p, captainEmail: e.target.value }))} className="input" required />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="coach-name">{t('dash.coach')}</label>
                <input id="coach-name" type="text" value={newTeam.coachName} onChange={e => setNewTeam(p => ({ ...p, coachName: e.target.value }))} className="input" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="coach-email">{t('dash.coachEmail')}</label>
                <input id="coach-email" type="email" value={newTeam.coachEmail} onChange={e => setNewTeam(p => ({ ...p, coachEmail: e.target.value }))} className="input" />
              </div>
            </div>

            <div>
              <div className="roster-link" style={{ marginBottom: '0.6rem' }}>
                <span className="field-label">{t('dash.roster', { n: players.length })}</span>
                <button type="button" onClick={addPlayerForm} className="text-link">{t('dash.addPlayer')}</button>
              </div>
              {players.map((p, i) => (
                <div key={i} className="roster-row">
                  <label className="sr-only" htmlFor={`summoner-${i}`}>{t('dash.summoner')}</label>
                  <input id={`summoner-${i}`} type="text" placeholder={t('dash.summoner')} value={p.summonerName} onChange={e => updatePlayer(i, 'summonerName', e.target.value)} className="input" />
                  <label className="sr-only" htmlFor={`riot-${i}`}>{t('dash.riot')}</label>
                  <input id={`riot-${i}`} type="text" placeholder={t('dash.riot')} value={p.riotId} onChange={e => updatePlayer(i, 'riotId', e.target.value)} className="input" />
                  <label className="sr-only" htmlFor={`role-${i}`}>{t('dash.role')}</label>
                  <select id={`role-${i}`} value={p.role} onChange={e => updatePlayer(i, 'role', e.target.value)} className="input select">
                    {ROLES.map(r => <option key={r} value={r}>{t('role.' + r)}</option>)}
                  </select>
                  <label className="sr-only" htmlFor={`rank-${i}`}>{t('dash.rank')}</label>
                  <select id={`rank-${i}`} value={p.rank} onChange={e => updatePlayer(i, 'rank', e.target.value)} className="input select">
                    {RANKS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <button type="button" onClick={() => removePlayer(i)} className="btn btn-ghost btn-sm btn-danger" aria-label={`${t('common.remove')} ${i + 1}`}>{t('common.remove')}</button>
                </div>
              ))}
            </div>
            <div className="inline-actions">
              <button type="submit" className="btn btn-primary btn-sm">{t('dash.createTeam')}</button>
              <button type="button" onClick={() => { setShowNewTeam(false); setPlayers([]); }} className="btn btn-secondary btn-sm">{t('common.cancel')}</button>
            </div>
          </form>
        </section>
      )}

      <div className="stack">
        {teams.length === 0 && <div className="card empty">{t('dash.none')}</div>}
        {teams.map(team => (
          <article key={team.id} className="card card-pad roster-link">
            <div>
              <div className="inline-actions">
                <strong>{team.name}</strong>
                {statusBadge(team.status)}
              </div>
              <p className="sub" style={{ marginTop: '0.25rem' }}>{t('common.captain')}: {team.captain_name} · {team.city}</p>
            </div>
            <div className="record">
              <span className="win">{team.wins}{t('common.w')}</span>
              <span className="loss">{team.losses}{t('common.l')}</span>
              <span className="muted">{team.points} {t('common.pts')}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
