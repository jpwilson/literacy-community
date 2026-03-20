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

  useEffect(() => {
    handleSearch();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-28 md:pb-8">
      <div className="mb-8">
        <div className="inline-block bg-neo-cyan text-neo-black px-4 py-1 font-headline font-bold text-sm border-2 border-neo-black mb-3">
          SEARCH
        </div>
        <h1 className="text-4xl md:text-5xl font-black font-headline tracking-tighter uppercase">
          Find Literacy Leaders
        </h1>
        <p className="text-neo-muted mt-1">Search by demographics and shared challenges</p>
      </div>

      {/* Filters */}
      <div className="neo-card mb-8 relative">
        <div className="absolute -top-4 -right-4 bg-neo-yellow px-4 py-1 border-2 border-neo-black font-headline font-black uppercase text-xs rotate-3">
          Filters
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block font-headline font-bold text-xs uppercase mb-2">District Type</label>
            <select
              value={filters.district_type}
              onChange={(e) => setFilters({ ...filters, district_type: e.target.value })}
              className="neo-input"
            >
              <option value="">All Types</option>
              <option value="urban">Urban</option>
              <option value="suburban">Suburban</option>
              <option value="rural">Rural</option>
            </select>
          </div>
          <div>
            <label className="block font-headline font-bold text-xs uppercase mb-2">Min Students</label>
            <input
              type="number"
              value={filters.min_students}
              onChange={(e) => setFilters({ ...filters, min_students: e.target.value })}
              placeholder="e.g., 1000"
              className="neo-input"
            />
          </div>
          <div>
            <label className="block font-headline font-bold text-xs uppercase mb-2">Max Students</label>
            <input
              type="number"
              value={filters.max_students}
              onChange={(e) => setFilters({ ...filters, max_students: e.target.value })}
              placeholder="e.g., 100000"
              className="neo-input"
            />
          </div>
          <div>
            <label className="block font-headline font-bold text-xs uppercase mb-2">Min Match Score</label>
            <select
              value={filters.min_score}
              onChange={(e) => setFilters({ ...filters, min_score: e.target.value })}
              className="neo-input"
            >
              <option value="0">Show All</option>
              <option value="0.1">10%+</option>
              <option value="0.25">25%+</option>
              <option value="0.5">50%+</option>
              <option value="0.75">75%+</option>
            </select>
          </div>
        </div>

        <div className="mb-4">
          <label className="block font-headline font-bold text-xs uppercase mb-2">Filter by Challenges</label>
          <ProblemStatementSelector
            selected={filters.problem_ids}
            onChange={(ids) => setFilters({ ...filters, problem_ids: ids })}
          />
        </div>

        <button onClick={handleSearch} className="neo-btn neo-btn-primary" disabled={loading}>
          <span className="material-symbols-outlined">search</span>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {searched && (
        <div>
          <h2 className="font-headline font-black text-2xl uppercase mb-4">
            {results.length} Result{results.length !== 1 ? 's' : ''}
          </h2>
          <MatchResults results={results} />
        </div>
      )}
    </div>
  );
}
