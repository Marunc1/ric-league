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
    let cancel = false;
    (async () => {
      try {
        const nextStats = await api.stats();
        if (cancel) return;
        setStats(nextStats);
        if (nextStats && nextStats.tournament) setInfo(nextStats.tournament);
        const nextNews = await api.news.list();
        if (!cancel) setNews(nextNews.slice(0, 3));
      } catch { /* retried in the API helper; the page keeps its empty state */ }
    })();
    return () => { cancel = true; };
  }, []);

  const name = info?.name || 'RIC League';
  const full = info?.full_name || 'Romanian Internet Cafe League';
  const city = info?.final_city || 'Timișoara';
  const venue = info?.final_venue || 'RIC Arena Timișoara';
  const motto = info?.motto || 'Every City. One Champion.';
  const path = [
    { title: t('home.path1t'), desc: t('home.path1d') },
    { title: t('home.path2t'), desc: t('home.path2d') },
    { title: t('home.path3t'), desc: t('home.path3d') },
    { title: t('home.path4t'), desc: t('home.path4d') },
  ];
  const statItems = stats ? [
    { label: t('common.cities'), value: stats.cities },
    { label: t('common.cafes'), value: stats.cafes },
    { label: t('common.teams'), value: stats.teams },
    { label: t('common.players'), value: stats.players },
    { label: t('common.matches'), value: stats.matches },
    { label: t('common.live'), value: stats.liveMatches, tone: 'live' },
  ] : [];

  return (
    <div>
      <section className="broadcast-hero" aria-labelledby="hero-title">
        <div>
          <p className="lower-third">
            <span>01</span>
            {t('home.organized', { name: info?.organizer || 'Loolish Media Group' })}
          </p>
          <h1 id="hero-title" className="broadcast-title">
            Every City.<br /><em>One Champion.</em>
          </h1>
          <p className="hero-full">{full}</p>
          <p className="hero-kicker">
            {info?.status ? t('status.' + info.status) : t('common.loading')}
            {' · '}{venue}
          </p>
          <div className="hero-actions">
            <Link to="/cafes" className="btn btn-primary">{t('home.findCafe')}</Link>
            <Link to="/standings" className="btn btn-secondary">{t('home.standings')}</Link>
          </div>
        </div>
        <div className="broadcast-mark" aria-hidden="true">
          <LogoStack />
        </div>
      </section>

      {stats && (
        <section className="stat-grid cols-6 scorebug" aria-label={t('standings.title')}>
          {statItems.map(s => (
            <div key={s.label} className={`stat${s.tone ? ` stat-${s.tone}` : ''}`}>
              <div className="stat-value">{formatNumber(s.value, lang)}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </section>
      )}

      <section aria-labelledby="path-title" className="home-block">
        <p className="lower-third"><span>02</span><span id="path-title">{t('home.path')}</span></p>
        <ol className="path">
          {path.map((item, i) => (
            <li key={item.title} className="path-step">
              <span className="path-index">{String(i + 1).padStart(2, '0')}</span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-split">
        <article>
          <p className="lower-third"><span>03</span>{t('home.about', { name })}</p>
          <p className="secondary">{t('home.aboutBody', { full, city })}</p>
          <p className="hero-motto">&ldquo;{motto}&rdquo;</p>
        </article>
        <aside className="fact-rail">
          <p className="lower-third"><span>04</span>{t('home.finals')}</p>
          <dl className="meta-list">
            <div><dt>{t('home.location')}</dt><dd>{venue}, {city}</dd></div>
            <div><dt>{t('home.season')}</dt><dd>{info?.season || '1'}</dd></div>
            <div><dt>{t('home.organizer')}</dt><dd>{info?.organizer || 'Loolish Media Group'}</dd></div>
          </dl>
          <Link to="/finals" className="text-link">{t('common.learnMore')}</Link>
        </aside>
      </section>

      {news.length > 0 && (
        <section aria-labelledby="news-title" className="home-block">
          <div className="section-head">
            <h2 id="news-title">{t('home.news')}</h2>
            <Link to="/news" className="text-link">{t('common.viewAll')}</Link>
          </div>
          <ol className="rundown">
            {news.map(n => (
              <li key={n.id}>
                <time dateTime={n.created_at}>{formatDate(n.created_at, lang)}</time>
                <div>
                  <h3>{n.title}</h3>
                  <p className="line-clamp-2">{n.content}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
