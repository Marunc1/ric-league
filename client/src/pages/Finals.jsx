import { useState, useEffect } from 'react';
import { api } from '../api';
import Bracket from '../components/Bracket';
import { useI18n } from '../I18n';

export default function Finals() {
  const { t } = useI18n();
  const [info, setInfo] = useState(null);
  const [bracket, setBracket] = useState(null);

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const nextInfo = await api.info();
        if (cancel) return;
        setInfo(nextInfo);
        const stages = await api.stages.list();
        const final = stages.find(s => s.type === 'finals');
        if (!final || cancel) return;
        const nextBracket = await api.bracket(final.id);
        if (!cancel) setBracket(nextBracket);
      } catch { /* finals copy still renders without a bracket */ }
    })();
    return () => { cancel = true; };
  }, []);

  const titleFor = (round) => (round === '1' ? t('finals.sf') : t('finals.gf'));

  return (
    <div className="rise">
      <section className="hero" aria-labelledby="finals-title">
        <div className="hero-kicker">{t('finals.kicker')}</div>
        <h1 id="finals-title" className="hero-title">
          <span className="hero-title-gold">RIC</span>
          <span className="hero-title-rest">{t('finals.word')}</span>
        </h1>
        <p className="hero-motto">{info?.final_city || 'Timișoara'}</p>
        <p className="hero-full">{info?.final_venue || 'RIC Arena Timișoara'}</p>
        <p className="hero-full" style={{ fontStyle: 'italic' }}>&ldquo;Every City. One Champion.&rdquo;</p>
      </section>

      <div className="panel-grid cols-2" style={{ marginBottom: '1.5rem' }}>
        <article className="card card-pad-lg">
          <h2 style={{ fontSize: '1.45rem', textTransform: 'uppercase', marginBottom: '0.9rem' }}>{t('finals.format')}</h2>
          <ul className="bullet-list">
            <li><span className="dot" style={{ background: 'var(--color-gold)' }} />{t('finals.f1')}</li>
            <li><span className="dot" style={{ background: 'var(--color-cyan)' }} />{t('finals.f2')}</li>
            <li><span className="dot" style={{ background: 'var(--color-accent)' }} />{t('finals.f3')}</li>
            <li><span className="dot" style={{ background: 'var(--color-win)' }} />{t('finals.f4')}</li>
          </ul>
        </article>
        <article className="card card-pad-lg">
          <h2 style={{ fontSize: '1.45rem', textTransform: 'uppercase', marginBottom: '0.9rem' }}>{t('finals.prizes')}</h2>
          <div className="stack">
            {[
              { place: '1', prize: t('finals.p1'), color: 'var(--color-gold)' },
              { place: '2', prize: t('finals.p2'), color: 'var(--color-text-secondary)' },
              { place: '3', prize: t('finals.p3'), color: '#e7b089' },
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
          <h2 style={{ fontSize: '1.6rem', textTransform: 'uppercase', marginBottom: '1rem' }}>{t('finals.bracket')}</h2>
          <Bracket rounds={bracket.rounds} titleFor={titleFor} />
        </section>
      )}
    </div>
  );
}
