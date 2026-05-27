import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search as SearchIcon, ArrowLeft, User } from 'lucide-react';

const Search = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [notFoundMessage, setNotFoundMessage] = useState('');

  const performSearch = async (searchTerm) => {
    if (!searchTerm.trim()) {
      setResults([]);
      setNotFoundMessage('');
      return;
    }

    setSearching(true);
    setNotFoundMessage('');
    try {
      const response = await fetch(`/api/search/?q=${encodeURIComponent(searchTerm)}`, {
        headers: { 'Accept': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        setResults(data.users || []);
        if (!data.users || data.users.length === 0) {
          setNotFoundMessage(`No users found for "${searchTerm}"`);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      performSearch(query);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  return (
    <div className="app-container">
      <div className="card-wrapper">
        {/* Top Navbar */}
        <div className="top-navbar">
          <Link to="/home" className="btn-secondary" style={{ padding: '8px' }}>
            <ArrowLeft size={18} />
          </Link>
          <h1 style={{ fontSize: '20px', flexGrow: 1, textAlign: 'center', marginRight: '34px' }}>
            Find <span>Users</span>
          </h1>
        </div>

        {/* Search Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-muted)' }}>
              <SearchIcon size={18} />
            </span>
            <input
              type="text"
              className="input-field"
              placeholder="Search by username..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ paddingLeft: '48px' }}
              autoFocus
            />
          </div>

          {/* Search Results */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
            {searching ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '30px' }}>
                <div className="spinner"></div>
              </div>
            ) : results.length > 0 ? (
              results.map((user) => (
                <Link
                  key={user.username}
                  to={`/user/${user.username}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '14px 18px',
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    textDecoration: 'none',
                    color: 'var(--text-primary)',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--bg-card-hover)';
                    e.currentTarget.style.borderColor = 'var(--accent-purple)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
                    e.currentTarget.style.borderColor = 'var(--border-color)';
                  }}
                >
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(147, 57, 245, 0.1)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent-purple)',
                    fontWeight: '600',
                  }}>
                    <User size={18} />
                  </div>
                  <span style={{ fontSize: '16px', fontWeight: '600' }}>{user.username}</span>
                </Link>
              ))
            ) : query.trim() ? (
              <div style={{
                textAlign: 'center',
                padding: '40px 20px',
                color: 'var(--text-secondary)',
                fontSize: '15px'
              }}>
                {notFoundMessage}
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '60px 20px',
                color: 'var(--text-muted)',
                fontSize: '14px',
                border: '1px dashed var(--border-color)',
                borderRadius: 'var(--radius-md)',
              }}>
                Type a name above to search for people in the system.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Search;
