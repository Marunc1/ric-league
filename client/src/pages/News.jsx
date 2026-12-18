import { useState, useEffect } from 'react';
import { api } from '../api';
import { useI18n } from '../I18n';
import { formatDate } from '../i18n';

export default function News() {
  const { t, lang } = useI18n();
  const [news, setNews] = useState([]);
  useEffect(() => { api.news.list().then(setNews).catch(() => {}); }, []);

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">{t('news.eyebrow')}</p>
        <h1 className="page-title">{t('news.title')}</h1>
        <p className="page-subtitle">{t('news.sub')}</p>
      </header>
      {news.length === 0 && <div className="card empty">{t('news.empty')}</div>}
      <div className="stack">
        {news.map(n => (
          <article key={n.id} className={`card card-pad-lg news-card${n.is_featured ? ' is-featured' : ''}`}>
            {n.is_featured ? <span className="badge badge-gold">{t('common.featured')}</span> : null}
            <div className="muted" style={{ fontSize: '0.85rem', marginTop: n.is_featured ? '0.55rem' : 0 }}>
              <time dateTime={n.created_at}>{formatDate(n.created_at, lang)}</time>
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
