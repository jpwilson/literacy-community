import React, { useState, useEffect } from 'react';
import api from '../api';

export default function ProblemStatementSelector({ selected, onChange }) {
  const [problems, setProblems] = useState([]);

  useEffect(() => {
    api.get('/members/problems/').then((res) => {
      setProblems(res.data.results || res.data);
    }).catch(() => {});
  }, []);

  const toggle = (id) => {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {problems.map((p) => (
        <label
          key={p.id}
          className={`neo-chip ${selected.includes(p.id) ? 'selected' : ''}`}
        >
          <input
            type="checkbox"
            checked={selected.includes(p.id)}
            onChange={() => toggle(p.id)}
            style={{ display: 'none' }}
          />
          {p.title}
        </label>
      ))}
    </div>
  );
}
