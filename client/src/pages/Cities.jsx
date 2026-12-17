import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { CITY_REGION_MAP } from '../cityRegions';

const REGION_COLORS = {
  Nord: 'from-blue-500/20 to-blue-600/10 border-blue-500/30 text-blue-400',
  Sud: 'from-red-500/20 to-red-600/10 border-red-500/30 text-red-400',
  Est: 'from-green-500/20 to-green-600/10 border-green-500/30 text-green-400',
  Vest: 'from-purple-500/20 to-purple-600/10 border-purple-500/30 text-purple-400',
};

export default function Cities() {
  const [regions, setRegions] = useState([]);
  const [cafes, setCafes] = useState([]);

  useEffect(() => {
    api.regions().then(setRegions).catch(() => {});
    api.cafes.list().then(setCafes).catch(() => {});
  }, []);

  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  return (
    <div className="animate-slide-up">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black text-ric-gold mb-2">Cities</h1>
        <p className="text-gray-500 italic">"Every City. One Champion."</p>
        <p className="text-xs text-gray-600 mt-2">Top 2 teams from each region advance to the RIC League Finals</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {regions.map(r => {
          const cities = CITY_REGION_MAP[r.name] || JSON.parse(r.cities);
          const regionCafes = cafes.filter(c => c.region_id === r.id);
          const regionColor = REGION_COLORS[r.name] || '';
          return (
            <div key={r.id} className={`bg-gradient-to-br ${regionColor} border rounded-xl p-5`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-black text-xl">{r.name}</h3>
                <span className="text-xs bg-black/20 px-3 py-1 rounded-full font-bold">
                  {regionCafes.length} cafe{regionCafes.length !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {cities.map(city => {
                  const count = regionCafes.filter(c => norm(c.city) === norm(city)).length;
                  return (
                    <div key={city} className="flex items-center justify-between bg-black/20 rounded-lg px-3 py-2">
                      <span className="text-sm">{city}</span>
                      {count > 0 ? (
                        <span className="text-xs font-bold">{count} cafe{count !== 1 ? 's' : ''}</span>
                      ) : (
                        <span className="text-xs text-gray-500">-</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 bg-ric-card border border-ric-border rounded-xl p-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="text-center">
            <div className="text-4xl font-black text-ric-gold mb-2">8</div>
            <div className="text-sm text-gray-400">Teams advance to Finals</div>
            <div className="text-xs text-gray-500">(2 per region)</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-black text-ric-blue mb-2">1</div>
            <div className="text-sm text-gray-400">Champion crowned at Finals</div>
            <div className="text-xs text-gray-500">Timișoara</div>
          </div>
        </div>
      </div>

      <div className="mt-6 text-center">
        <Link to="/cafe/register" className="inline-block px-8 py-3 bg-gradient-to-r from-ric-gold to-ric-darkGold text-black font-bold rounded-lg hover:opacity-90 transition">
          Register Your Cafe
        </Link>
      </div>
    </div>
  );
}
