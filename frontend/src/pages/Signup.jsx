import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, User, Mail, Lock } from 'lucide-react';

const Signup = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password1, setPassword1] = useState('');
  const [password2, setPassword2] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { signupUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username || !email || !password1 || !password2) {
      setError('Please fill in all fields.');
      return;
    }

    if (password1 !== password2) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await signupUser(username, email, password1, password2);
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Registration failed. Username or email might already be in use.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-container">
      <div className="card-wrapper" style={{ height: 'auto', maxWidth: '420px', padding: '32px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '32px', fontFamily: 'var(--font-heading)', fontWeight: '700', marginBottom: '8px' }}>
            Get <span>Started</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
            Create an account to start connecting
          </p>
        </div>

        {error && (
          <div className="alert alert-danger">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-muted)' }}>
              <User size={18} />
            </span>
            <input
              type="text"
              className="input-field"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ paddingLeft: '48px' }}
              disabled={submitting}
              required
            />
          </div>

          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-muted)' }}>
              <Mail size={18} />
            </span>
            <input
              type="email"
              className="input-field"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ paddingLeft: '48px' }}
              disabled={submitting}
              required
            />
          </div>

          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-muted)' }}>
              <Lock size={18} />
            </span>
            <input
              type="password"
              className="input-field"
              placeholder="Password"
              value={password1}
              onChange={(e) => setPassword1(e.target.value)}
              style={{ paddingLeft: '48px' }}
              disabled={submitting}
              required
            />
          </div>

          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-muted)' }}>
              <Lock size={18} />
            </span>
            <input
              type="password"
              className="input-field"
              placeholder="Confirm Password"
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
              style={{ paddingLeft: '48px' }}
              disabled={submitting}
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={submitting} style={{ marginTop: '8px' }}>
            {submitting ? 'Creating account...' : (
              <>
                <UserPlus size={20} />
                <span>Sign Up</span>
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent-purple)', fontWeight: '600', textDecoration: 'none' }}>
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;
