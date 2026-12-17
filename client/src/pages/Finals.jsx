import { useState, useEffect } from 'react';
import { api } from '../api';

export default function Finals() {
  const [info, setInfo] = useState(null);
  const [bracket, setBracket] = useState(null);

  useEffect(() => {
    api.info().then(setInfo).catch(() => {});
    api.stages.list().then(stages => {
      const final = stages.find(s => s.type === 'finals');
      if (final) api.bracket(final.id).then(setBracket).catch(() => {});
    }).catch(() => {});
  }, []);

  return (
    <div className="animate-slide-up">
      <div className="relative overflow-hidden rounded-2xl mb-8">
        <div className="absolute inset-0 bg-gradient-to-br from-ric-accent/30 via-ric-bg to-ric-gold/20" />
        <div className="relative text-center py-16 px-4">
          <div className="inline-block px-4 py-1 rounded-full bg-white/10 text-xs text-white/80 mb-4">Grand Finals</div>
          <h1 className="text-5xl md:text-7xl font-black mb-3">
            <span className="bg-gradient-to-r from-ric-gold via-white to-ric-accent bg-clip-text text-transparent">RIC FINALS</span>
          </h1>
          <p className="text-ric-gold text-xl font-bold mb-2">{info?.final_city || 'Timișoara'}</p>
          <p className="text-gray-400 mb-2">{info?.final_venue || 'RIC Arena Timișoara'}</p>
          <p className="text-sm text-gray-500 italic">"Every City. One Champion."</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-ric-card border border-ric-border rounded-xl p-6">
          <h3 className="font-bold text-lg mb-3">Format</h3>
          <div className="space-y-2 text-sm text-gray-400">
            <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-ric-gold" />Top teams from Regional Qualifiers</div>
            <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-ric-blue" />Best of 5 (Semifinals & Finals)</div>
            <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-ric-accent" />Live casting & production</div>
            <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-400" />Audience seating available</div>
          </div>
        </div>
        <div className="bg-ric-card border border-ric-border rounded-xl p-6">
          <h3 className="font-bold text-lg mb-3">Prizes</h3>
          <div className="space-y-2">
            {[
              { place: '1st', prize: 'Champion Trophy + Prizes', color: 'text-ric-gold' },
              { place: '2nd', prize: 'Runner-up Trophy + Prizes', color: 'text-gray-300' },
              { place: '3rd', prize: 'Bronze Medal + Prizes', color: 'text-amber-600' },
            ].map(p => (
              <div key={p.place} className="flex items-center gap-3 bg-ric-bg rounded-lg px-3 py-2">
                <span className={`font-black text-lg ${p.color}`}>{p.place}</span>
                <span className="text-sm text-gray-400">{p.prize}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {bracket && Object.keys(bracket.rounds).length > 0 && (
        <div className="overflow-x-auto">
          <h2 className="text-xl font-bold text-center mb-4">Finals Bracket</h2>
          <div className="flex gap-6 items-start min-w-max py-4 justify-center">
            {Object.entries(bracket.rounds).map(([round, matches]) => (
              <div key={round} className="flex flex-col gap-3">
                <h3 className="text-center text-xs font-bold text-gray-500 mb-2">{round === '1' ? 'Semifinals' : 'Grand Final'}</h3>
                <div className="flex flex-col justify-around" style={{ minHeight: `${matches.length * 90}px` }}>
                  {matches.map(m => (
                    <div key={m.id} className={`bg-ric-card border rounded-xl p-3 w-56 mx-auto ${m.status === 'live' ? 'border-ric-gold animate-pulse-gold' : 'border-ric-border'}`}>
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
    </div>
  );
}
