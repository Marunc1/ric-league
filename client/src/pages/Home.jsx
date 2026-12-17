import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Home() {
  const [stats, setStats] = useState(null);
  const [info, setInfo] = useState(null);
  const [news, setNews] = useState([]);

  useEffect(() => {
    api.stats().then(setStats).catch(() => {});
    api.info().then(setInfo).catch(() => {});
    api.news.list().then(d => setNews(d.slice(0, 3))).catch(() => {});
  }, []);

  const statusLabels = { registration: 'Inscrieri deschise', groups: 'Faza grupelor', knockout: 'Playoffs', final: 'Finals', completed: 'Sezon incheiat' };

  return (
    <div className="animate-slide-up">
      <div className="relative overflow-hidden rounded-2xl mb-8">
        <div className="absolute inset-0 bg-gradient-to-br from-ric-gold/20 via-ric-bg to-ric-blue/20" />
        <div className="absolute inset-0 opacity-5" style={{backgroundImage:'radial-gradient(circle at 30% 50%,#C89B3C 0%,transparent 40%),radial-gradient(circle at 70% 50%,#0A97B0 0%,transparent 40%)'}} />
        <div className="relative text-center py-16 px-4">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-ric-card border border-ric-border text-xs text-gray-400 mb-6">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            {info?.status ? statusLabels[info.status] || info.status : 'Se incarca...'}
          </div>
          <div className="mb-4">
            <span className="text-sm text-gray-500 uppercase tracking-widest">Organized by</span>
            <div className="text-lg font-bold text-ric-gold">{info?.organizer || 'Loolish Gaming'}</div>
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-3">
            <span className="bg-gradient-to-r from-ric-gold via-white to-ric-blue bg-clip-text text-transparent">{info?.name || 'RIC League'}</span>
          </h1>
          <p className="text-gray-400 text-xl mb-2">{info?.full_name || 'Romanian Internet Cafe League'}</p>
          <p className="text-ric-blue font-semibold text-lg italic mb-8">"{info?.motto || 'Every City. One Champion.'}"</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/cafes" className="px-8 py-3 bg-gradient-to-r from-ric-gold to-ric-darkGold text-black font-bold rounded-lg hover:scale-105 transition transform">Find Your Cafe</Link>
            <Link to="/standings" className="px-8 py-3 border border-ric-border text-white font-bold rounded-lg hover:border-ric-gold transition">View Standings</Link>
          </div>
        </div>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-sm uppercase tracking-widest text-gray-600 mb-6">Tournament Path</h2>
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          {[
            { icon: '🏠', title: 'Local Qualifiers', desc: 'Every city, every cafe' },
            null,
            { icon: '🌍', title: 'Regional Qualifiers', desc: '6 regions compete' },
            null,
            { icon: '🏆', title: 'RIC League Finals', desc: 'Top teams clash' },
            null,
            { icon: '👑', title: 'Champion', desc: 'One city stands' },
          ].map((item, i) => item ? (
            <div key={i} className="bg-ric-card border border-ric-border rounded-xl p-5 w-48 hover:border-ric-gold/50 transition">
              <div className="text-3xl mb-2">{item.icon}</div>
              <div className="font-bold text-sm">{item.title}</div>
              <div className="text-xs text-gray-500">{item.desc}</div>
            </div>
          ) : (
            <div key={i} className="text-ric-gold text-2xl font-bold hidden md:block">→</div>
          ))}
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-8">
          {[
            { label: 'Cities', value: stats.cities, color: 'text-ric-blue' },
            { label: 'Cafes', value: stats.cafes, color: 'text-ric-gold' },
            { label: 'Teams', value: stats.teams, color: 'text-green-400' },
            { label: 'Players', value: stats.players, color: 'text-purple-400' },
            { label: 'Matches', value: stats.matches, color: 'text-white' },
            { label: 'Live', value: stats.liveMatches, color: 'text-red-400' },
          ].map(s => (
            <div key={s.label} className="bg-ric-card border border-ric-border rounded-xl p-3 text-center">
              <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
              <div className="text-[10px] text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {news.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Latest News</h2>
            <Link to="/news" className="text-xs text-ric-gold hover:underline">View All</Link>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {news.map(n => (
              <div key={n.id} className="bg-ric-card border border-ric-border rounded-xl p-5 hover:border-ric-gold/30 transition">
                <div className="text-xs text-gray-500 mb-2">{new Date(n.created_at).toLocaleDateString('ro-RO')}</div>
                <h3 className="font-bold mb-2">{n.title}</h3>
                <p className="text-sm text-gray-400 line-clamp-3">{n.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-ric-card border border-ric-border rounded-xl p-6">
          <h3 className="font-bold text-ric-gold mb-3">About {info?.name || 'RIC League'}</h3>
          <p className="text-sm text-gray-400 mb-3">
            {info?.full_name || 'Romanian Internet Cafe League'} is the premier esports tournament connecting internet cafes across all of Romania.
            From local qualifiers to the grand finals in {info?.final_city || 'Timișoara'}, every city has a chance to crown a champion.
          </p>
          <p className="text-sm text-gray-500 italic">"{info?.motto || 'Every City. One Champion.'}"</p>
        </div>
        <div className="bg-ric-card border border-ric-border rounded-xl p-6">
          <h3 className="font-bold text-ric-gold mb-3">Finals</h3>
          <div className="text-sm text-gray-400 space-y-2">
            <div><span className="text-gray-500">Location:</span> {info?.final_venue || 'RIC Arena Timișoara'}, {info?.final_city || 'Timișoara'}</div>
            <div><span className="text-gray-500">Season:</span> {info?.season || '1'}</div>
            <div><span className="text-gray-500">Organizer:</span> {info?.organizer || 'Loolish Gaming'}</div>
          </div>
          <Link to="/finals" className="inline-block mt-3 text-sm text-ric-gold hover:underline">Learn more →</Link>
        </div>
      </div>
    </div>
  );
}
