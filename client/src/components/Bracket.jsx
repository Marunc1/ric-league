function won(match, teamId) {
  return Boolean(match.winner_id && teamId && match.winner_id === teamId);
}

function MatchCard({ match }) {
  return (
    <article className={`card match-card${match.status === 'live' ? ' is-live' : ''}`}>
      {match.status === 'live' && (
        <div className="kicker-row" style={{ padding: '0.15rem 0.35rem 0.25rem' }}>
          <span className="badge badge-live"><span className="live-dot" aria-hidden="true" /> Live</span>
        </div>
      )}
      <div className={`match-row${won(match, match.team1_id) ? ' is-winner' : ''}`}>
        <span>{match.team1_name || 'TBD'}</span>
        <span className="match-score">{match.status !== 'pending' ? match.team1_score : ''}</span>
      </div>
      <div className="match-divider" />
      <div className={`match-row${won(match, match.team2_id) ? ' is-winner' : ''}`}>
        <span>{match.team2_name || 'TBD'}</span>
        <span className="match-score">{match.status !== 'pending' ? match.team2_score : ''}</span>
      </div>
    </article>
  );
}

export default function Bracket({ rounds, titleFor }) {
  const entries = Object.entries(rounds || {});
  if (!entries.length) return null;

  return (
    <div>
      <p className="bracket-hint">Scroll sideways to see the full bracket.</p>
      <div className="bracket-scroll" tabIndex={0} aria-label="Bracket">
        <div className="bracket">
          {entries.map(([round, matches]) => (
            <section key={round} className="bracket-col" aria-label={titleFor(round, matches)}>
              <h3 className="bracket-round">{titleFor(round, matches)}</h3>
              <div className="bracket-matches" style={{ minHeight: `${matches.length * 108}px` }}>
                {matches.map((m) => <MatchCard key={m.id} match={m} />)}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
