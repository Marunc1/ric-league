import { useState, useEffect } from 'react';
import { api } from '../api';
import Bracket from '../components/Bracket';

export default function Finals() {
  const [info, setInfo] = useState(null);
  const [bracket, setBracket] = useState(null);

  useEffect(() => {
    api.info().then(setInfo).catch(() => {});
    api.stages.list().then(stages => {
      const final = stages.find(s => s.type === 'finals');
      if (final) api.bracket(final.id).then(setBracket).catch(() => {});
    }).catch(() => {});
  }, []);

  const titleFor = (round) => (round === '1' ? 'Semifinals' : 'Grand Final');

  return (
    <div className="rise">
      <section className="hero" aria-labelledby="finals-title">
        <div className="hero-kicker">Grand Finals</div>
        <h1 id="finals-title" className="hero-title">
          <span className="hero-title-gold">RIC</span>
          <span className="hero-title-rest">Finals</span>
        </h1>
        <p className="hero-motto">{info?.final_city || 'Timișoara'}</p>
        <p className="hero-full">{info?.final_venue || 'RIC Arena Timișoara'}</p>
        <p className="hero-full" style={{ fontStyle: 'italic' }}>&ldquo;Every City. One Champion.&rdquo;</p>
      </section>

      <div className="panel-grid cols-2" style={{ marginBottom: '1.5rem' }}>
        <article className="card card-pad-lg">
          <h2 style={{ fontSize: '1.45rem', textTransform: 'uppercase', marginBottom: '0.9rem' }}>Format</h2>
          <ul className="bullet-list">
            <li><span className="dot" style={{ background: 'var(--color-gold)' }} />Top teams from Regional Qualifiers</li>
            <li><span className="dot" style={{ background: 'var(--color-cyan)' }} />Best of 5 (Semifinals & Finals)</li>
            <li><span className="dot" style={{ background: 'var(--color-accent)' }} />Live casting & production</li>
            <li><span className="dot" style={{ background: 'var(--color-win)' }} />Audience seating available</li>
          </ul>
        </article>
        <article className="card card-pad-lg">
          <h2 style={{ fontSize: '1.45rem', textTransform: 'uppercase', marginBottom: '0.9rem' }}>Prizes</h2>
          <div className="stack">
            {[
              { place: '1st', prize: 'Champion Trophy + Prizes', color: 'var(--color-gold)' },
              { place: '2nd', prize: 'Runner-up Trophy + Prizes', color: 'var(--color-text-secondary)' },
              { place: '3rd', prize: 'Bronze Medal + Prizes', color: '#e7b089' },
            ].map(p => (
              <div key={p.place} className="prize">
                <strong style={{ color: p.color }}>{p.place}</strong>
                <span className="secondary">{p.prize}</span>
              </div>
            ))}
          </div>
        </article>
      </div>

      {bracket && Object.keys(bracket.rounds).length > 0 && (
        <section>
          <h2 className="center" style={{ fontSize: '1.6rem', textTransform: 'uppercase', marginBottom: '1rem' }}>Finals Bracket</h2>
          <Bracket rounds={bracket.rounds} titleFor={titleFor} />
        </section>
      )}
    </div>
  );
}
