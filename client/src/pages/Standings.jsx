import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Standings() {
  const [standings, setStandings] = useState([]);

  useEffect(() => { api.standings().then(setStandings).catch(() => {}); }, []);

  return (
    <div className="animate-slide-up">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-black text-ric-gold mb-2">Standings</h1>
        <p className="text-gray-500">Season {new Date().getFullYear()}</p>
      </div>
      <div className="bg-ric-card border border-ric-border rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-500 text-xs border-b border-ric-border">
              <th className="text-left py-3 px-4">#</th>
              <th className="text-left py-3">Team</th>
              <th className="text-left py-3 hidden md:table-cell">City</th>
              <th className="text-center py-3">W</th>
              <th className="text-center py-3">L</th>
              <th className="text-center py-3">Pts</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((t, i) => {
              const wr = t.wins + t.losses > 0 ? Math.round((t.wins / (t.wins + t.losses)) * 100) : 0;
              return (
                <tr key={t.id} className={`border-b border-ric-border/30 hover:bg-ric-bg/50 transition ${i < 3 ? 'bg-ric-gold/5' : ''}`}>
                  <td className="py-3 px-4 font-bold text-gray-500">{i + 1}</td>
                  <td className="py-3">
                    <Link to={`/teams/${t.slug}`} className="font-bold hover:text-ric-gold transition">{t.name}</Link>
                    <div className="text-[10px] text-gray-500">{t.cafe_name}</div>
                  </td>
                  <td className="py-3 text-gray-400 hidden md:table-cell">{t.city}</td>
                  <td className="text-center py-3 text-green-400 font-bold">{t.wins}</td>
                  <td className="text-center py-3 text-red-400">{t.losses}</td>
                  <td className="text-center py-3 font-black text-ric-gold">{t.points}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {standings.length === 0 && <div className="p-12 text-center text-gray-500">No standings yet.</div>}
      </div>
    </div>
  );
}
