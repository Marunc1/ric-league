import { useState, useEffect } from 'react';
import { api } from '../api';

export default function Schedule() {
  const [events, setEvents] = useState([]);
  useEffect(() => { api.schedule.list().then(setEvents).catch(() => {}); }, []);

  const typeColors = { local: 'text-green-400 bg-green-500/10', regional: 'text-ric-blue bg-ric-blue/10', finals: 'text-ric-gold bg-ric-gold/10' };

  return (
    <div className="animate-slide-up">
      <h1 className="text-3xl font-black text-ric-gold mb-6">Schedule</h1>
      {events.length === 0 && <div className="bg-ric-card border border-ric-border rounded-xl p-12 text-center text-gray-500">No events scheduled.</div>}
      <div className="space-y-3">
        {events.map(e => (
          <div key={e.id} className="bg-ric-card border border-ric-border rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-center min-w-[60px]">
                <div className="text-lg font-black">{e.date?.split('-')[2]}</div>
                <div className="text-[10px] text-gray-500">{e.date?.split('-')[1]}/{e.date?.split('-')[0]}</div>
              </div>
              <div>
                <div className="font-bold">{e.event_name}</div>
                <div className="text-xs text-gray-500">{e.city || 'TBD'} {e.cafe_name ? `• ${e.cafe_name}` : ''}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] px-2 py-1 rounded-full ${typeColors[e.event_type] || ''}`}>{e.event_type}</span>
              <span className={`text-[10px] px-2 py-1 rounded-full ${e.status === 'live' ? 'text-red-400 bg-red-500/10' : e.status === 'completed' ? 'text-gray-500 bg-gray-500/10' : 'text-green-400 bg-green-500/10'}`}>{e.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
