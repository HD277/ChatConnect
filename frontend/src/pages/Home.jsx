import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Edit2, Search, MessageSquare, UserCheck, UserMinus, UserX } from 'lucide-react';

const Home = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { logoutUser } = useAuth();
  const navigate = useNavigate();

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/user/', {
        headers: { 'Accept': 'application/json' }
      });
      if (response.ok) {
        const result = await response.json();
        setData(result);
      } else {
        setError('Failed to fetch user data.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while loading dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();

    // Auto-poll in background every 4 seconds to fetch new friend requests/connections
    const interval = setInterval(() => {
      fetch('/api/user/', {
        headers: { 'Accept': 'application/json' }
      })
      .then(res => {
        if (res.ok) return res.json();
      })
      .then(result => {
        if (result) {
          setData(result);
        }
      })
      .catch(err => console.error("Polling error:", err));
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  const handleAccept = async (friendUsername) => {
    try {
      const response = await fetch('/api/accept_request/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ username: friendUsername })
      });
      if (response.ok) {
        // Refresh data
        fetchUserData();
      } else {
        alert('Could not accept friend request.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (friendUsername) => {
    if (!confirm(`Are you sure you want to remove ${friendUsername}?`)) return;
    try {
      const response = await fetch('/api/delete_friend/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ username: friendUsername })
      });
      if (response.ok) {
        // Refresh data
        fetchUserData();
      } else {
        alert('Could not delete friend/request.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div className="spinner"></div>
          <span style={{ color: 'var(--text-secondary)' }}>Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="card-wrapper">
        {/* Top Navbar */}
        <div className="top-navbar">
          <h1>Chat<span>Connect</span></h1>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link to="/search" className="btn-secondary" style={{ padding: '8px' }} title="Search Users">
              <Search size={18} />
            </Link>
            <Link to="/edit" className="btn-secondary" style={{ padding: '8px' }} title="Edit Profile">
              <Edit2 size={18} />
            </Link>
            <button onClick={handleLogout} className="btn-danger" style={{ padding: '8px' }} title="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </div>

        {/* Dashboard Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* User Profile Card */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(147, 57, 245, 0.08), rgba(255, 132, 0, 0.04))',
            border: '1px solid rgba(147, 57, 245, 0.15)',
            borderRadius: 'var(--radius-md)',
            padding: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-orange))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontWeight: '700',
              fontSize: '22px'
            }}>
              {data?.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '2px' }}>
                {data?.username}
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                {data?.email}
              </p>
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {/* Pending Friend Requests */}
          {data?.requests && data.requests.length > 0 && (
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>
                Friend Requests ({data.requests.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {data.requests.map((req) => (
                  <div key={req.username} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)'
                  }}>
                    <Link to={`/user/${req.username}`} style={{ color: 'var(--text-primary)', fontWeight: '500', textDecoration: 'none', fontSize: '15px' }}>
                      {req.username}
                    </Link>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleAccept(req.username)} className="btn-secondary" style={{ padding: '6px 12px', borderColor: 'var(--success)', color: 'var(--success)' }}>
                        <UserCheck size={16} />
                        <span>Accept</span>
                      </button>
                      <button onClick={() => handleDelete(req.username)} className="btn-danger" style={{ padding: '6px 12px' }}>
                        <UserX size={16} />
                        <span>Ignore</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Friends List */}
          <div>
            <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>
              My Friends
            </h3>
            {data?.friends && data.friends.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.friends.map((friend) => (
                  <div key={friend.username} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 18px',
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    transition: 'all 0.2s ease'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: friend.accepted ? 'rgba(147, 57, 245, 0.15)' : 'rgba(255, 132, 0, 0.15)',
                        border: `1px solid ${friend.accepted ? 'var(--accent-purple)' : 'var(--accent-orange)'}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: friend.accepted ? 'var(--accent-purple)' : 'var(--accent-orange)',
                        fontWeight: '600',
                        fontSize: '14px'
                      }}>
                        {friend.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <Link to={`/user/${friend.username}`} style={{ color: 'var(--text-primary)', fontWeight: '600', textDecoration: 'none', fontSize: '16px' }}>
                          {friend.username}
                        </Link>
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          {friend.accepted ? 'Connected' : 'Pending Approval'}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      {friend.accepted && (
                        <Link to={`/chat/${friend.username}`} className="btn-secondary" style={{ padding: '8px 14px', borderColor: 'var(--accent-purple)', color: 'var(--accent-purple)' }}>
                          <MessageSquare size={16} />
                          <span>Chat</span>
                        </Link>
                      )}
                      <button onClick={() => handleDelete(friend.username)} className="btn-danger" style={{ padding: '8px' }} title={friend.accepted ? "Remove Friend" : "Cancel Request"}>
                        <UserMinus size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '40px 20px',
                border: '1px dashed var(--border-color)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-secondary)'
              }}>
                <p style={{ marginBottom: '12px' }}>No friends added yet.</p>
                <Link to="/search" className="btn-primary" style={{ display: 'inline-flex', width: 'auto', padding: '10px 18px', fontSize: '14px' }}>
                  <Search size={16} />
                  <span>Find Friends</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
