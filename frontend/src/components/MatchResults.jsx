import React from 'react';
import MemberCard from './MemberCard';

export default function MatchResults({ results }) {
  if (!results || results.length === 0) {
    return (
      <div className="neo-card text-center">
        <p className="font-headline font-bold uppercase text-neo-muted">
          No matching members found. Try adjusting your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {results.map((item, idx) => (
        <MemberCard key={idx} member={item.member} scores={item.scores} />
      ))}
    </div>
  );
}
