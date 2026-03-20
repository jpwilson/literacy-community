import React from 'react';
import MemberCard from './MemberCard';

export default function MatchResults({ results }) {
  if (!results || results.length === 0) {
    return <p className="no-results">No matching members found. Try adjusting your filters.</p>;
  }

  return (
    <div className="match-results-grid">
      {results.map((item, idx) => (
        <MemberCard key={idx} member={item.member} scores={item.scores} />
      ))}
    </div>
  );
}
