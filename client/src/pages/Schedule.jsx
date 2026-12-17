import { useState, useEffect } from 'react';
import { api } from '../api';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const TYPE_BADGE = { local: 'badge-win', regional: 'badge-cyan', finals: 'badge-gold' };

export default function Schedule() {
  const [events, setEvents] = useState([]);
  useEffect(() => { api.schedule.list().then(setEvents).catch(() => {}); }, []);

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">Season calendar</p>
        <h1 className="page-title">Schedule</h1>
        <p className="page-subtitle">Local qualifiers, regional finals, and the road to Timișoara.</p>
      </header>
      {events.length === 0 && <div className="card empty">No events scheduled.</div>}
      <div className="stack">
        {events.map(e => {
          const parts = (e.date || '').split('-');
          const month = MONTHS[(Number(parts[1]) || 1) - 1] || '';
          const statusClass = e.status === 'live' ? 'badge-live' : e.status === 'completed' ? 'badge-muted' : 'badge-win';
          return (
            <article key={e.id} className="card schedule-row">
              <time className="schedule-date" dateTime={e.date}>
                <span className="schedule-day">{parts[2] || '—'}</span>
                <span className="schedule-month">{month} {parts[0] || ''}</span>
              </time>
              <div className="schedule-body">
                <h2>{e.event_name}</h2>
                <p>{e.city || 'TBD'}{e.cafe_name ? ` · ${e.cafe_name}` : ''}</p>
              </div>
              <div className="schedule-badges">
                <span className={`badge ${TYPE_BADGE[e.event_type] || 'badge-muted'}`}>{e.event_type}</span>
                <span className={`badge ${statusClass}`}>
                  {e.status === 'live' && <span className="live-dot" aria-hidden="true" />}
                  {e.status}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
