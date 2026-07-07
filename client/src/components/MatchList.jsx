import React from 'react';

function formatMatchDate(match) {
  if (match.kickoffTimeTbd) {
    const date = new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    }).format(new Date(match.matchDate));
    return `${date} · Kickoff TBD`;
  }

  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(match.matchDate));
}

export default function MatchList({ matches, selectedMatchId, onSelect }) {
  return (
    <aside className="panel match-list">
      <div className="panel-heading">
        <h2>Matches</h2>
        <span>{matches.length}</span>
      </div>
      <div className="match-buttons">
        {matches.map((match) => (
          <button
            key={match._id}
            type="button"
            className={selectedMatchId === match._id ? 'active' : ''}
            onClick={() => onSelect(match._id)}
          >
            <strong>{match.title}</strong>
            <span>{formatMatchDate(match)}</span>
            <small>{match.stadium}{match.city ? `, ${match.city}` : ''}</small>
            <small className="source-line">{match.source === 'api-football' ? 'API-Football import' : 'Manual match'}</small>
          </button>
        ))}
      </div>
    </aside>
  );
}
