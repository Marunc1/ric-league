import { useState, useEffect } from 'react';
import { api } from '../api';

export default function Playoffs() {
  const [stages, setStages] = useState([]);
  const [activeStage, setActiveStage] = useState(null);
  const [bracket, setBracket] = useState(null);

  useEffect(() => {
    api.stages.list().then(s => {
      setStages(s);
      const playoff = s.find(st => st.type === 'knockout' || st.type === 'regional_qualifier') || s[s.length - 1];
      if (playoff) { setActiveStage(playoff.id); api.bracket(playoff.id).then(setBracket).catch(() => {}); }
    }).catch(() => {});
  }, []);

  const loadBracket = (stageId) => {
    setActiveStage(stageId);
    api.bracket(stageId).then(setBracket).catch(() => {});
  };

  const roundNames = { 1: 'Round 1', 2: 'Quarterfinals', 3: 'Semifinals', 4: 'Finals' };

  return (
    <div className="animate-slide-up">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-black text-ric-gold mb-2">Playoffs</h1>
        <p className="text-gray-500">Single elimination bracket</p>
      </div>

      <div className="flex gap-2 mb-6 justify-center overflow-x-auto">
        {stages.filter(s => s.type !== 'hall_of_fame').map(s => (
          <button key={s.id} onClick={() => loadBracket(s.id)} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${activeStage === s.id ? 'bg-ric-gold text-black' : 'bg-ric-card border border-ric-border text-gray-400'}`}>
            {s.name}
            {s.status === 'active' && <span className="ml-2 w-2 h-2 rounded-full bg-green-400 inline-block" />}
          </button>
        ))}
      </div>

      {bracket && (
        <div className="overflow-x-auto">
          <div className="flex gap-6 items-start min-w-max py-4">
            {Object.entries(bracket.rounds).map(([round, matches]) => (
              <div key={round} className="flex flex-col gap-3">
                <h3 className="text-center text-xs font-bold text-gray-500 mb-2">{roundNames[round] || `Round ${round}`}</h3>
                <div className="flex flex-col justify-around" style={{ minHeight: `${matches.length * 90}px` }}>
                  {matches.map(m => (
                    <div key={m.id} className={`bg-ric-card border rounded-xl p-3 w-52 mx-auto ${m.status === 'live' ? 'border-red-500 animate-pulse-gold' : 'border-ric-border'}`}>
                      <div className={`flex items-center justify-between py-1 px-2 rounded text-sm ${m.winner_id === m.team1_id ? 'bg-green-500/10 text-green-400 font-bold' : 'text-gray-300'}`}>
                        <span className="truncate">{m.team1_name || 'TBD'}</span>
                        <span className="ml-2">{m.status !== 'pending' ? m.team1_score : ''}</span>
                      </div>
                      <div className="border-t border-ric-border/30 my-1" />
                      <div className={`flex items-center justify-between py-1 px-2 rounded text-sm ${m.winner_id === m.team2_id ? 'bg-green-500/10 text-green-400 font-bold' : 'text-gray-300'}`}>
                        <span className="truncate">{m.team2_name || 'TBD'}</span>
                        <span className="ml-2">{m.status !== 'pending' ? m.team2_score : ''}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {bracket && Object.keys(bracket.rounds).length === 0 && <div className="text-center text-gray-500 py-8">Bracket not yet generated.</div>}
      {!bracket && <div className="text-center text-gray-500 py-8">Select a stage or wait for bracket generation.</div>}
    </div>
  );
}
