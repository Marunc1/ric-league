import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const STATUS_LABELS = {
  registration: 'Inscrieri deschise',
  groups: 'Faza grupelor',
  knockout: 'Playoffs',
  final: 'Finals',
  completed: 'Sezon incheiat',
};

const PATH = [
  { title: 'Local Qualifiers', desc: 'Every city, every cafe' },
  { title: 'Regional Qualifiers', desc: '4 regions compete' },
  { title: 'RIC League Finals', desc: 'Top teams clash' },
  { title: 'Champion', desc: 'One city stands' },
];

export default function Home() {
  const [stats, setStats] = useState(null);
  const [info, setInfo] = useState(null);
  const [news, setNews] = useState([]);

  useEffect(() => {
    api.stats().then(setStats).catch(() => {});
    api.info().then(setInfo).catch(() => {});
    api.news.list().then(d => setNews(d.slice(0, 3))).catch(() => {});
  }, []);

  const statItems = stats ? [
    { label: 'Cities', value: stats.cities, tone: 'cyan' },
    { label: 'Cafes', value: stats.cafes, tone: 'gold' },
    { label: 'Teams', value: stats.teams, tone: 'win' },
    { label: 'Players', value: stats.players, tone: 'violet' },
    { label: 'Matches', value: stats.matches, tone: '' },
    { label: 'Live', value: stats.liveMatches, tone: 'live' },
  ] : [];

  return (
    <div className="rise">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-kicker">
          <span className="live-dot" aria-hidden="true" />
          {info?.status ? STATUS_LABELS[info.status] || info.status : 'Se incarca...'}
        </div>
        <p className="eyebrow">Organized by {info?.organizer || 'Loolish Gaming'}</p>
        <h1 id="hero-title" className="hero-title">
          <span className="hero-title-gold">{(info?.name || 'RIC League').split(' ')[0]}</span>
          <span className="hero-title-rest">{(info?.name || 'RIC League').split(' ').slice(1).join(' ')}</span>
        </h1>
        <p className="hero-full">{info?.full_name || 'Romanian Internet Cafe League'}</p>
        <p className="hero-motto">&ldquo;{info?.motto || 'Every City. One Champion.'}&rdquo;</p>
        <div className="hero-actions">
          <Link to="/cafes" className="btn btn-primary">Find Your Cafe</Link>
          <Link to="/standings" className="btn btn-secondary">View Standings</Link>
        </div>
      </section>

      <section aria-labelledby="path-title">
        <div className="page-header" style={{ marginBottom: '1rem' }}>
          <h2 id="path-title" className="eyebrow">Tournament Path</h2>
        </div>
        <ol className="path">
          {PATH.map((item, i) => (
            <li key={item.title} className="card path-step">
              <span className="path-index">{String(i + 1).padStart(2, '0')}</span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {stats && (
        <section className="card stat-grid cols-6" aria-label="League totals" style={{ marginTop: '1.5rem' }}>
          {statItems.map(s => (
            <div key={s.label} className={`stat stat-${s.tone}`}>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </section>
      )}

      {news.length > 0 && (
        <section aria-labelledby="news-title">
          <div className="section-head">
            <h2 id="news-title">Latest News</h2>
            <Link to="/news" className="text-link">View All</Link>
          </div>
          <div className="panel-grid cols-3">
            {news.map(n => (
              <article key={n.id} className="card card-pad news-card">
                <time className="muted" dateTime={n.created_at} style={{ fontSize: '0.85rem' }}>
                  {new Date(n.created_at).toLocaleDateString('ro-RO')}
                </time>
                <h3>{n.title}</h3>
                <p className="line-clamp-3">{n.content}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="panel-grid cols-2" style={{ marginTop: '1.5rem' }}>
        <article className="card card-pad-lg">
          <h2 className="gold" style={{ fontSize: '1.4rem', textTransform: 'uppercase' }}>About {info?.name || 'RIC League'}</h2>
          <p className="secondary mt-sm">
            {info?.full_name || 'Romanian Internet Cafe League'} is the premier esports tournament connecting internet cafes across all of Romania.
            From local qualifiers to the grand finals in {info?.final_city || 'Timișoara'}, every city has a chance to crown a champion.
          </p>
          <p className="muted mt-sm" style={{ fontStyle: 'italic' }}>&ldquo;{info?.motto || 'Every City. One Champion.'}&rdquo;</p>
        </article>
        <article className="card card-pad-lg">
          <h2 className="gold" style={{ fontSize: '1.4rem', textTransform: 'uppercase' }}>Finals</h2>
          <div className="meta-list mt-sm">
            <div><span>Location</span> {info?.final_venue || 'RIC Arena Timișoara'}, {info?.final_city || 'Timișoara'}</div>
            <div><span>Season</span> {info?.season || '1'}</div>
            <div><span>Organizer</span> {info?.organizer || 'Loolish Gaming'}</div>
          </div>
          <Link to="/finals" className="text-link" style={{ display: 'inline-block', marginTop: '1rem' }}>Learn more</Link>
        </article>
      </section>
    </div>
  );
}
