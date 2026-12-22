import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage } from 'api/axios';
import { useAuth } from 'context/AuthContext';
import shop from 'assets/shop-night.svg';

// Public demo account with staff rights. It cannot delete sales or manage people.
const DEMO = { username: 'staff', password: 'staff123' };

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  useEffect(() => { document.title = 'Sign in | BizAnalyzer'; }, []);

  const signIn = async ({ username, password }) => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', { username: username.trim(), password });
      if (!data?.token) throw new Error('No token');
      login(data);
      toast.success(`Signed in as ${data.username}`);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response
        ? errorMessage(err, 'Sign-in failed. Try again.')
        : 'The server did not answer. Try again in a minute.');
      setBusy(false);
    }
  };

  return (
    <main className="login">
      <div className="login-scene">
        <img src={shop} alt="" />
        <div>
          <h2>Know what your shop earned today</h2>
          <p>Bill customers, track stock and see your profit in one place.</p>
        </div>
      </div>
      <div className="login-form">
        <div className="brand"><img src="/favicon.svg" alt="" />BizAnalyzer</div>
        <h1>Sign in</h1>
        <p>Enter your username and password.</p>
        <form onSubmit={(e) => { e.preventDefault(); signIn(form); }}>
          <label>Username
            <input id="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={form.username} onChange={set('username')} />
          </label>
          <label htmlFor="password">Password
            <span className="password">
              <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={form.password} onChange={set('password')} />
              <button type="button" className="icon-btn" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(s => !s)}>
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </span>
          </label>
          {error && <p className="field-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
        </form>
        <section className="demo" aria-label="Demo login">
          <p>Just looking? Use the demo login.</p>
          <dl>
            <div><dt>Username</dt><dd>{DEMO.username}</dd></div>
            <div><dt>Password</dt><dd>{DEMO.password}</dd></div>
          </dl>
          <button type="button" className="btn btn-outline" disabled={busy} onClick={() => signIn(DEMO)}>Sign in as staff</button>
        </section>
      </div>
    </main>
  );
}
