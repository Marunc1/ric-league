import { useState, useEffect } from 'react';
import { api } from '../api';

export default function News() {
  const [news, setNews] = useState([]);
  useEffect(() => { api.news.list().then(setNews).catch(() => {}); }, []);

  return (
    <div className="animate-slide-up">
      <h1 className="text-3xl font-black text-ric-gold mb-6">News</h1>
      {news.length === 0 && <div className="bg-ric-card border border-ric-border rounded-xl p-12 text-center text-gray-500">No news yet.</div>}
      <div className="space-y-4">
        {news.map(n => (
          <div key={n.id} className={`bg-ric-card border border-ric-border rounded-xl p-6 ${n.is_featured ? 'border-ric-gold/50' : ''}`}>
            {n.is_featured ? <span className="inline-block px-2 py-0.5 bg-ric-gold/20 text-ric-gold text-[10px] rounded-full mb-2">FEATURED</span> : null}
            <div className="text-xs text-gray-500 mb-1">{new Date(n.created_at).toLocaleDateString('ro-RO')} • {n.author}</div>
            <h2 className="text-lg font-bold mb-2">{n.title}</h2>
            <p className="text-sm text-gray-400 whitespace-pre-line">{n.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
