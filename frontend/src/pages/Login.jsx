import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Key, Mail, User } from 'lucide-react';

const Login = () => {
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!emailOrUsername || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setSubmitting(true);
    try {
      await loginUser(emailOrUsername, password);
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Incorrect email/username or password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-container">
      <div className="card-wrapper" style={{ height: 'auto', maxWidth: '420px', padding: '32px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <h1 style={{ fontSize: '32px', fontFamily: 'var(--font-heading)', fontWeight: '700', marginBottom: '8px' }}>
            Welcome <span>Back</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
            Log in to continue chatting with your friends
          </p>
        </div>

        {error && (
          <div className="alert alert-danger">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-muted)' }}>
              <User size={18} />
            </span>
            <input
              type="text"
              className="input-field"
              placeholder="Username or Email"
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              style={{ paddingLeft: '48px' }}
              disabled={submitting}
              required
            />
          </div>

          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-muted)' }}>
              <Key size={18} />
            </span>
            <input
              type="password"
              className="input-field"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ paddingLeft: '48px' }}
              disabled={submitting}
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={submitting} style={{ marginTop: '8px' }}>
            {submitting ? 'Signing in...' : (
              <>
                <LogIn size={20} />
                <span>Log In</span>
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: 'var(--accent-purple)', fontWeight: '600', textDecoration: 'none' }}>
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
