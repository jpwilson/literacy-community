import React from 'react';
import { Link } from 'react-router-dom';

export default function MemberCard({ member, scores }) {
  const user = member.user;
  const district = member.district;

  return (
    <div className="member-card">
      <div className="member-card-header">
        <div className="member-avatar">
          {(user.first_name?.[0] || 'U')}{(user.last_name?.[0] || '')}
        </div>
        <div>
          <h4 className="member-name">
            <Link to={`/members/${member.id}`}>
              {user.first_name} {user.last_name}
            </Link>
          </h4>
          <p className="member-role">{member.role_title}</p>
        </div>
      </div>
      {district && (
        <p className="member-district">
          {district.name}, {district.state}
          <span className="badge badge-type">{district.district_type}</span>
          <span className="badge badge-size">{district.size_category}</span>
        </p>
      )}
      {member.problem_statements && member.problem_statements.length > 0 && (
        <div className="member-problems">
          {member.problem_statements.slice(0, 3).map((ps) => (
            <span key={ps.id} className="problem-tag">{ps.title}</span>
          ))}
          {member.problem_statements.length > 3 && (
            <span className="problem-tag problem-tag-more">+{member.problem_statements.length - 3} more</span>
          )}
        </div>
      )}
      {scores && (
        <div className="match-scores">
          <div className="score-bar">
            <span>Overall Match</span>
            <div className="score-fill" style={{ width: `${scores.overall * 100}%` }}>
              {Math.round(scores.overall * 100)}%
            </div>
          </div>
          <div className="score-details">
            <span>Demographics: {Math.round(scores.demographic_similarity * 100)}%</span>
            <span>Problems: {Math.round(scores.problem_overlap * 100)}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
