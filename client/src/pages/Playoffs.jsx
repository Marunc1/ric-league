import { useState, useEffect } from 'react';
import { api } from '../api';
import Bracket from '../components/Bracket';
import { useI18n } from '../I18n';

export default function Playoffs() {
  const { t } = useI18n();
  const [stages, setStages] = useState([]);
  const [activeStage, setActiveStage] = useState(null);
  const [bracket, setBracket] = useState(null);

  useEffect(() => {
    api.stages.list().then(s => {
      setStages(s);
      const playoff = s.find(st => st.type === 'knockout' || st.type === 'regional_qualifier') || s[s.length - 1];
      if (playoff) { setActiveStage(playoff.id); api.bracket(playoff.id).then(setBracket).catch(() => {}); }
    }).catch(() => {});
  }, []);

  const loadBracket = (stageId) => {
    setActiveStage(stageId);
    api.bracket(stageId).then(setBracket).catch(() => {});
  };

  const titleFor = (round, matches) => {
    if (matches.length === 1) return t('playoffs.final');
    if (matches.length === 2) return t('playoffs.sf');
    if (matches.length === 4) return t('playoffs.qf');
    if (matches.length === 8) return t('playoffs.r16');
    return t('playoffs.round', { n: round });
  };

  const visible = stages.filter(s => s.type !== 'hall_of_fame');
  const empty = bracket && Object.keys(bracket.rounds).length === 0;

  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">{t('playoffs.eyebrow')}</p>
        <h1 className="page-title">{t('playoffs.title')}</h1>
        <p className="page-subtitle">{t('playoffs.sub')}</p>
      </header>

      <div className="segmented" role="group" aria-label={t('playoffs.stages')} style={{ width: 'fit-content', margin: '0 auto 1.5rem' }}>
        {visible.map(s => (
          <button key={s.id} type="button" aria-pressed={activeStage === s.id} onClick={() => loadBracket(s.id)}>
            {s.name}
            {s.status === 'active' && <span className="live-dot" aria-hidden="true" style={{ marginLeft: '0.4rem' }} />}
          </button>
        ))}
      </div>

      {bracket && !empty && <Bracket rounds={bracket.rounds} titleFor={titleFor} />}
      {empty && <div className="card empty">{t('playoffs.empty')}</div>}
      {!bracket && <div className="card empty">{t('playoffs.wait')}</div>}
    </div>
  );
}
