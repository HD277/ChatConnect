import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, UserPlus, UserMinus, UserCheck, MessageSquare, AlertCircle } from 'lucide-react';

const Profile = () => {
  const { username } = useParams();
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const navigate = useNavigate();

  const fetchProfileDetails = async () => {
    try {
      const response = await fetch(`/api/user/${encodeURIComponent(username)}/`, {
        headers: { 'Accept': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        setDetails(data);
      } else {
        const errData = await response.json();
        setError(errData.error || 'Failed to load user profile.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while loading profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileDetails();
  }, [username]);

  const handleAction = async (endpoint) => {
    setActionLoading(true);
    try {
      const response = await fetch(`/api/${endpoint}/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ username: username })
      });
      if (response.ok) {
        await fetchProfileDetails();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to complete action.');
      }
    } catch (e) {
      console.error(e);
      alert('An error occurred.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div className="spinner"></div>
          <span style={{ color: 'var(--text-secondary)' }}>Loading profile...</span>
        </div>
      </div>
    );
  }

  const { user_details, is_self } = details || {};

  return (
    <div className="app-container">
      <div className="card-wrapper" style={{ height: 'auto', maxHeight: '700px' }}>
        {/* Top Navbar */}
        <div className="top-navbar">
          <button onClick={() => navigate(-1)} className="btn-secondary" style={{ padding: '8px' }}>
            <ArrowLeft size={18} />
          </button>
          <h1 style={{ fontSize: '20px', flexGrow: 1, textAlign: 'center', marginRight: '34px' }}>
            User <span>Profile</span>
          </h1>
        </div>

        {/* Profile Body */}
        <div style={{ padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '28px', alignItems: 'center' }}>
          {error ? (
            <div style={{ textAlign: 'center', color: 'var(--danger)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <AlertCircle size={40} />
              <p>{error}</p>
              <Link to="/home" className="btn-secondary" style={{ marginTop: '12px' }}>Back to Home</Link>
            </div>
          ) : (
            <>
              {/* Large Avatar */}
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-orange))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontWeight: '700',
                fontSize: '42px',
                boxShadow: 'var(--shadow-lg)'
              }}>
                {user_details?.username?.charAt(0).toUpperCase()}
              </div>

              {/* User Names */}
              <div style={{ textAlign: 'center' }}>
                <h2 style={{ fontSize: '26px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '6px' }}>
                  {user_details?.username}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '15px' }}>
                  <Mail size={16} />
                  <span>{user_details?.email}</span>
                </div>
              </div>

              <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--border-color)', margin: '4px 0' }} />

              {/* Dynamic Action Buttons */}
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {is_self ? (
                  <div style={{
                    textAlign: 'center',
                    padding: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    border: '1px dashed var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--text-muted)',
                    fontSize: '14px'
                  }}>
                    This is your own profile. You can edit your details from the settings on the dashboard.
                  </div>
                ) : (
                  <>
                    {user_details?.send_request && (
                      <button
                        onClick={() => handleAction('add_friend')}
                        className="btn-primary"
                        disabled={actionLoading}
                      >
                        <UserPlus size={20} />
                        <span>Send Friend Request</span>
                      </button>
                    )}

                    {user_details?.not_accepted && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{
                          textAlign: 'center',
                          padding: '12px',
                          backgroundColor: 'rgba(255, 132, 0, 0.05)',
                          border: '1px solid rgba(255, 132, 0, 0.15)',
                          borderRadius: 'var(--radius-md)',
                          color: 'var(--accent-orange)',
                          fontSize: '14px',
                          fontWeight: '500'
                        }}>
                          Friend Request Pending
                        </div>
                        <button
                          onClick={() => handleAction('delete_friend')}
                          className="btn-danger"
                          style={{ width: '100%', padding: '14px' }}
                          disabled={actionLoading}
                        >
                          <UserMinus size={20} />
                          <span>Cancel Request</span>
                        </button>
                      </div>
                    )}

                    {user_details?.me_not_accepted && (
                      <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                          onClick={() => handleAction('accept_request')}
                          className="btn-primary"
                          style={{ flex: 1 }}
                          disabled={actionLoading}
                        >
                          <UserCheck size={20} />
                          <span>Accept</span>
                        </button>
                        <button
                          onClick={() => handleAction('delete_friend')}
                          className="btn-danger"
                          style={{ flex: 1, padding: '14px' }}
                          disabled={actionLoading}
                        >
                          <UserMinus size={20} />
                          <span>Ignore</span>
                        </button>
                      </div>
                    )}

                    {user_details?.is_friend && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <Link
                          to={`/chat/${user_details.username}`}
                          className="btn-primary"
                          style={{ textDecoration: 'none' }}
                        >
                          <MessageSquare size={20} />
                          <span>Start Chatting</span>
                        </Link>
                        <button
                          onClick={() => handleAction('delete_friend')}
                          className="btn-danger"
                          style={{ width: '100%', padding: '14px' }}
                          disabled={actionLoading}
                        >
                          <UserMinus size={20} />
                          <span>Remove Friend</span>
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
