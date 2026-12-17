import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { LogoStack } from '../components/Logo';
import { useI18n } from '../I18n';
import { formatDate, formatNumber } from '../i18n';

export default function Home() {
  const { t, lang } = useI18n();
  const [stats, setStats] = useState(null);
  const [info, setInfo] = useState(null);
  const [news, setNews] = useState([]);

  useEffect(() => {
    api.stats().then(setStats).catch(() => {});
    api.info().then(setInfo).catch(() => {});
    api.news.list().then(d => setNews(d.slice(0, 3))).catch(() => {});
  }, []);

  const name = info?.name || 'RIC League';
  const full = info?.full_name || 'Romanian Internet Cafe League';
  const city = info?.final_city || 'Timișoara';
  const path = [
    { title: t('home.path1t'), desc: t('home.path1d') },
    { title: t('home.path2t'), desc: t('home.path2d') },
    { title: t('home.path3t'), desc: t('home.path3d') },
    { title: t('home.path4t'), desc: t('home.path4d') },
  ];
  const statItems = stats ? [
    { label: t('common.cities'), value: stats.cities, tone: 'cyan' },
    { label: t('common.cafes'), value: stats.cafes, tone: 'gold' },
    { label: t('common.teams'), value: stats.teams, tone: 'win' },
    { label: t('common.players'), value: stats.players, tone: 'violet' },
    { label: t('common.matches'), value: stats.matches, tone: '' },
    { label: t('common.live'), value: stats.liveMatches, tone: 'live' },
  ] : [];

  return (
    <div className="rise">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-kicker">
          <span className="live-dot" aria-hidden="true" />
          {info?.status ? t('status.' + info.status) : t('common.loading')}
        </div>
        <p className="eyebrow">{t('home.organized', { name: info?.organizer || 'Loolish Media Group' })}</p>
        <h1 id="hero-title" className="hero-logo">
          <LogoStack />
        </h1>
        <p className="hero-full">{full}</p>
        <p className="hero-motto">&ldquo;{info?.motto || 'Every City. One Champion.'}&rdquo;</p>
        <div className="hero-actions">
          <Link to="/cafes" className="btn btn-primary">{t('home.findCafe')}</Link>
          <Link to="/standings" className="btn btn-secondary">{t('home.standings')}</Link>
        </div>
      </section>

      <section aria-labelledby="path-title">
        <div className="page-header" style={{ marginBottom: '1rem' }}>
          <h2 id="path-title" className="eyebrow">{t('home.path')}</h2>
        </div>
        <ol className="path">
          {path.map((item, i) => (
            <li key={item.title} className="card path-step">
              <span className="path-index">{String(i + 1).padStart(2, '0')}</span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {stats && (
        <section className="card stat-grid cols-6" aria-label={t('standings.title')} style={{ marginTop: '1.5rem' }}>
          {statItems.map(s => (
            <div key={s.label} className={`stat stat-${s.tone}`}>
              <div className="stat-value">{formatNumber(s.value, lang)}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </section>
      )}

      {news.length > 0 && (
        <section aria-labelledby="news-title">
          <div className="section-head">
            <h2 id="news-title">{t('home.news')}</h2>
            <Link to="/news" className="text-link">{t('common.viewAll')}</Link>
          </div>
          <div className="panel-grid cols-3">
            {news.map(n => (
              <article key={n.id} className="card card-pad news-card">
                <time className="muted" dateTime={n.created_at} style={{ fontSize: '0.85rem' }}>
                  {formatDate(n.created_at, lang)}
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
          <h2 className="gold" style={{ fontSize: '1.4rem', textTransform: 'uppercase' }}>{t('home.about', { name })}</h2>
          <p className="secondary mt-sm">{t('home.aboutBody', { full, city })}</p>
          <p className="muted mt-sm" style={{ fontStyle: 'italic' }}>&ldquo;{info?.motto || 'Every City. One Champion.'}&rdquo;</p>
        </article>
        <article className="card card-pad-lg">
          <h2 className="gold" style={{ fontSize: '1.4rem', textTransform: 'uppercase' }}>{t('home.finals')}</h2>
          <div className="meta-list mt-sm">
            <div><span>{t('home.location')}</span> {info?.final_venue || 'RIC Arena Timișoara'}, {city}</div>
            <div><span>{t('home.season')}</span> {info?.season || '1'}</div>
            <div><span>{t('home.organizer')}</span> {info?.organizer || 'Loolish Media Group'}</div>
          </div>
          <Link to="/finals" className="text-link" style={{ display: 'inline-block', marginTop: '1rem' }}>{t('common.learnMore')}</Link>
        </article>
      </section>
    </div>
  );
}
