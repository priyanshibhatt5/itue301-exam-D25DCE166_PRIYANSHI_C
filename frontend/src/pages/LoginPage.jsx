import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function LoginPage() {
  const { login, token, role } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const payload =
        mode === 'login' ? { email, password } : { name, email, password, phone };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      if (mode === 'register') {
        setSuccessMsg('Account registered! Please sign in with your credentials.');
        setMode('login');
        setPassword('');
      } else {
        login({ customer: data.customer, token: data.token });
        navigate(data.customer?.role === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <section className="page-center">
      <div className="card auth-card">
        <div className="auth-header">
          <h1>{mode === 'login' ? 'Sign in to SwiftParcel' : 'Create Customer Account'}</h1>
          <p className="muted">
            Book courier shipments, track live status updates, and manage deliveries.
          </p>
        </div>

        {token && (
          <div className="alert alert-info">
            Already signed in as <strong>{role}</strong>.{' '}
            <button
              type="button"
              className="link-btn"
              onClick={() => navigate(role === 'agent' ? '/agent' : '/my-parcels')}
            >
              Go to dashboard
            </button>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}
        {successMsg && <div className="alert alert-success">{successMsg}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          {mode === 'register' && (
            <>
              <label className="field">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priyanshi Bhatt"
                  required
                />
              </label>
              <label className="field">
                <span>Phone Number</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876501234"
                />
              </label>
            </>
          )}

          <label className="field">
            <span>Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="priyanshi@swiftparcel.in"
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Register'}
          </button>
        </form>

        <div className="auth-footer">
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
              setSuccessMsg('');
            }}
          >
            {mode === 'login'
              ? 'New customer? Create an account'
              : 'Already have an account? Sign in'}
          </button>
        </div>

        <div className="demo-box">
          <span className="demo-title">Quick Demo Credentials</span>
          <div className="demo-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => fillDemo('priyanshi@swiftparcel.in', 'Customer@123')}
            >
              Fill Customer
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => fillDemo('agent@swiftparcel.in', 'Agent@123')}
            >
              Fill Agent
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
