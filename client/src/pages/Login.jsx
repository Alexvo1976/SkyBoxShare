import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const demoAccounts = [
  { name: 'Alex / Admin', email: 'alex@skybox.com' },
  { name: 'Maria / 3 seats', email: 'maria@skybox.com' },
  { name: 'Juan / 2 seats', email: 'juan@skybox.com' },
  { name: 'Sofia / 2 seats', email: 'sofia@skybox.com' }
];

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('alex@skybox.com');
  const [password, setPassword] = useState('Password123!');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="brand-mark">SB</div>
        <p className="eyebrow">Sky Box Partner Portal</p>
        <h1>SkyBox Share</h1>
        <p className="muted">
          Release seats or parking when you cannot attend a match, and let another partner claim them.
        </p>

        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Email
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
          </label>
          <label>
            Password
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required />
          </label>
          {error && <div className="alert error">{error}</div>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <div className="demo-box">
          <strong>Seeded demo accounts</strong>
          <p>Password for all accounts: <code>Password123!</code></p>
          <div className="demo-grid">
            {demoAccounts.map((account) => (
              <button key={account.email} type="button" onClick={() => setEmail(account.email)}>
                <span>{account.name}</span>
                <small>{account.email}</small>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
