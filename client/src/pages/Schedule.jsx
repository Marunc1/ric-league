import { useState, useEffect } from 'react';
import { api } from '../api';
import { useI18n } from '../I18n';
import { formatMonth } from '../i18n';

const TYPE_BADGE = { local: 'badge-win', regional: 'badge-cyan', finals: 'badge-gold' };

export default function Schedule() {
  const { t, lang } = useI18n();
  const [events, setEvents] = useState([]);
  useEffect(() => { api.schedule.list().then(setEvents).catch(() => {}); }, []);

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">{t('schedule.eyebrow')}</p>
        <h1 className="page-title">{t('schedule.title')}</h1>
        <p className="page-subtitle">{t('schedule.sub')}</p>
      </header>
      {events.length === 0 && <div className="card empty">{t('schedule.empty')}</div>}
      <div className="stack">
        {events.map(e => {
          const when = formatMonth(e.date, lang);
          const statusKey = e.status === 'completed' ? 'status.completedEvent' : 'status.' + e.status;
          const statusClass = e.status === 'live' ? 'badge-live' : e.status === 'completed' ? 'badge-muted' : 'badge-win';
          return (
            <article key={e.id} className="card schedule-row">
              <time className="schedule-date" dateTime={e.date}>
                <span className="schedule-day">{when.day}</span>
                <span className="schedule-month">{when.month}</span>
              </time>
              <div className="schedule-body">
                <h2>{e.event_name}</h2>
                <p>{e.city || 'TBD'}{e.cafe_name ? ` · ${e.cafe_name}` : ''}</p>
              </div>
              <div className="schedule-badges">
              <span className={`badge ${TYPE_BADGE[e.event_type] || 'badge-muted'}`}>{t('type.' + e.event_type)}</span>
              <span className={`badge ${statusClass}`}>
                {e.status === 'live' && <span className="live-dot" aria-hidden="true" />}
                {t(statusKey)}
              </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
