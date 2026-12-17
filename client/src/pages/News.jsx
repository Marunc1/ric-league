import { useState, useEffect } from 'react';
import { api } from '../api';

export default function News() {
  const [news, setNews] = useState([]);
  useEffect(() => { api.news.list().then(setNews).catch(() => {}); }, []);

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">Loolish Gaming</p>
        <h1 className="page-title">News</h1>
        <p className="page-subtitle">Announcements from the Romanian Internet Cafe League.</p>
      </header>
      {news.length === 0 && <div className="card empty">No news yet.</div>}
      <div className="stack">
        {news.map(n => (
          <article key={n.id} className={`card card-pad-lg news-card${n.is_featured ? ' is-featured' : ''}`}>
            {n.is_featured ? <span className="badge badge-gold">Featured</span> : null}
            <div className="muted" style={{ fontSize: '0.85rem', marginTop: n.is_featured ? '0.55rem' : 0 }}>
              <time dateTime={n.created_at}>{new Date(n.created_at).toLocaleDateString('ro-RO')}</time>
              {' · '}{n.author}
            </div>
            <h2>{n.title}</h2>
            <p>{n.content}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
