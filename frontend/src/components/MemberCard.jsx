import React from 'react';
import { Link } from 'react-router-dom';

export default function MemberCard({ member, scores }) {
  const user = member.user;
  const district = member.district;
  const initials = `${user.first_name?.[0] || 'U'}${user.last_name?.[0] || ''}`;

  return (
    <div className="neo-card hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_0px_#2d2f2f] transition-all">
      <div className="flex items-center gap-3 mb-3">
        {member.avatar_url ? (
          <img src={member.avatar_url} alt={`${user.first_name} ${user.last_name}`} className="w-12 h-12 object-cover border-3 border-neo-black flex-shrink-0" />
        ) : (
          <div className="w-12 h-12 bg-neo-pink text-white flex items-center justify-center font-headline font-black text-lg border-3 border-neo-black flex-shrink-0">
            {initials}
          </div>
        )}
        <div>
          <h4 className="font-headline font-black text-lg uppercase leading-tight">
            <Link to={`/members/${member.id}`} className="text-neo-black no-underline hover:text-neo-pink-dark hover:no-underline">
              {user.first_name} {user.last_name}
            </Link>
          </h4>
          <p className="text-neo-muted text-sm font-headline font-bold">{member.role_title}</p>
        </div>
      </div>

      {district && (
        <div className="flex items-center flex-wrap gap-2 mb-3">
          <span className="text-sm font-body">{district.name}, {district.state}</span>
          <span className="neo-badge bg-neo-cyan">{district.district_type}</span>
          <span className="neo-badge bg-neo-yellow">{district.size_category}</span>
        </div>
      )}

      {member.problem_statements && member.problem_statements.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {member.problem_statements.slice(0, 3).map((ps) => (
            <span key={ps.id} className="neo-sticker bg-neo-bg text-xs">{ps.title}</span>
          ))}
          {member.problem_statements.length > 3 && (
            <span className="neo-sticker bg-neo-surface text-xs italic">+{member.problem_statements.length - 3} more</span>
          )}
        </div>
      )}

      {scores && (
        <div className="mt-3 pt-3 border-t-3 border-neo-black">
          <div className="flex items-center gap-3 mb-2">
            <span className="font-headline font-bold text-xs uppercase min-w-[80px]">Overall</span>
            <div className="flex-1 bg-neo-surface border-2 border-neo-black h-6">
              <div
                className="neo-score-bar bg-neo-pink"
                style={{ width: `${Math.max(scores.overall * 100, 8)}%` }}
              >
                {Math.round(scores.overall * 100)}%
              </div>
            </div>
          </div>
          <div className="flex gap-4 text-xs text-neo-muted font-headline font-bold">
            <span>Demo: {Math.round(scores.demographic_similarity * 100)}%</span>
            <span>Problems: {Math.round(scores.problem_overlap * 100)}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
