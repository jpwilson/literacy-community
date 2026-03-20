import React, { useState, useEffect } from 'react';
import api from '../api';
import MatchResults from './MatchResults';
import ProblemStatementSelector from './ProblemStatementSelector';

export default function MemberSearch() {
  const [filters, setFilters] = useState({
    district_type: '',
    min_students: '',
    max_students: '',
    problem_ids: [],
    min_score: '0.1',
  });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    setSearched(true);
    try {
      const params = new URLSearchParams();
      if (filters.district_type) params.append('district_type', filters.district_type);
      if (filters.min_students) params.append('min_students', filters.min_students);
      if (filters.max_students) params.append('max_students', filters.max_students);
      if (filters.min_score) params.append('min_score', filters.min_score);
      filters.problem_ids.forEach((id) => params.append('problem_ids', id));

      const res = await api.get(`/matching/?${params.toString()}`);
      setResults(res.data.results || []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Load initial results
  useEffect(() => {
    handleSearch();
  }, []);

  return (
    <div className="search-page">
      <h1>Find Literacy Leaders</h1>
      <p className="section-subtitle">Search by demographics and shared challenges</p>

      <div className="search-filters">
        <div className="filter-row">
          <div className="form-group">
            <label>District Type</label>
            <select
              value={filters.district_type}
              onChange={(e) => setFilters({ ...filters, district_type: e.target.value })}
            >
              <option value="">All Types</option>
              <option value="urban">Urban</option>
              <option value="suburban">Suburban</option>
              <option value="rural">Rural</option>
            </select>
          </div>
          <div className="form-group">
            <label>Min Students</label>
            <input
              type="number"
              value={filters.min_students}
              onChange={(e) => setFilters({ ...filters, min_students: e.target.value })}
              placeholder="e.g., 1000"
            />
          </div>
          <div className="form-group">
            <label>Max Students</label>
            <input
              type="number"
              value={filters.max_students}
              onChange={(e) => setFilters({ ...filters, max_students: e.target.value })}
              placeholder="e.g., 100000"
            />
          </div>
          <div className="form-group">
            <label>Min Match Score</label>
            <select
              value={filters.min_score}
              onChange={(e) => setFilters({ ...filters, min_score: e.target.value })}
            >
              <option value="0">Show All</option>
              <option value="0.1">10%+</option>
              <option value="0.25">25%+</option>
              <option value="0.5">50%+</option>
              <option value="0.75">75%+</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Filter by Challenges</label>
          <ProblemStatementSelector
            selected={filters.problem_ids}
            onChange={(ids) => setFilters({ ...filters, problem_ids: ids })}
          />
        </div>

        <button onClick={handleSearch} className="btn btn-primary" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {searched && (
        <div className="search-results">
          <h2>{results.length} Result{results.length !== 1 ? 's' : ''}</h2>
          <MatchResults results={results} />
        </div>
      )}
    </div>
  );
}
