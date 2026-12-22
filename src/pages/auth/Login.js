import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  Eye,
  EyeOff,
  BarChart3,
  Shield,
  Zap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({
    username: '',
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [slow, setSlow] = useState(false);

  // The free backend sleeps when idle, so explain a long first wait.
  useEffect(() => {
    if (!loading) {
      setSlow(false);
      return undefined;
    }
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, [loading]);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const res = await api.post('/auth/login', {
        username: form.username.trim(),
        password: form.password
      });

      if (!res.data || !res.data.token) {
        toast.error('Something went wrong. Please try again.');
        return;
      }

      login(res.data);

      toast.success('Welcome back!');
      navigate('/dashboard');

    } catch (err) {
      const status = err.response?.status;
      const serverMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.response?.data?.errorMessage;

      if (!err.response) {
        toast.error(
          'The server did not respond. Please try again in a minute.'
        );
      } else if (status === 401 || status === 403) {
        toast.error(serverMessage || 'Invalid username or password.');
      } else {
        toast.error(
          serverMessage || ('Login failed. Server status: ' + status)
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <div className="login-intro" style={{
        flex: 1,
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 60,
        position: 'relative',
        overflow: 'hidden'
      }}>

        <div style={{
          position: 'absolute',
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'rgba(99,102,241,0.08)',
          top: -100,
          left: -100
        }} />

        <div style={{
          position: 'absolute',
          width: 300,
          height: 300,
          borderRadius: '50%',
          background: 'rgba(139,92,246,0.06)',
          bottom: -50,
          right: -50
        }} />

        <div style={{
          position: 'relative',
          zIndex: 1,
          textAlign: 'center',
          maxWidth: 420
        }}>

          <div style={{
            width: 80,
            height: 80,
            borderRadius: 22,
            background: 'var(--gradient-purple)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 28px',
            boxShadow: '0 20px 60px rgba(99,102,241,0.4)'
          }}>
            <TrendingUp size={40} color="white" />
          </div>

          <h1 style={{
            fontSize: 42,
            fontWeight: 800,
            color: 'white',
            fontFamily: 'var(--font-heading)',
            lineHeight: 1.1,
            marginBottom: 16
          }}>
            Business &<br />
            <span style={{
              background: 'var(--gradient-purple)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Sales Analyzer
            </span>
          </h1>

          <p style={{
            color: '#94a3b8',
            fontSize: 16,
            lineHeight: 1.7,
            marginBottom: 48
          }}>
            Professional business intelligence platform
            to track sales, analyze profits and get
            smart insights.
          </p>

          {[
            {
              icon: BarChart3,
              text: 'Real-time analytics & charts'
            },
            {
              icon: Shield,
              text: 'Role-based access control'
            },
            {
              icon: Zap,
              text: 'AI-powered business assistant'
            }
          ].map(({ icon: Icon, text }) => (
            <div key={text} style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 16,
              textAlign: 'left'
            }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'rgba(99,102,241,0.15)',
                border: '1px solid rgba(99,102,241,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Icon size={18} color="#818cf8" />
              </div>

              <span style={{
                color: '#cbd5e1',
                fontSize: 14,
                fontWeight: 500
              }}>
                {text}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="login-panel" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-secondary)'
      }}>
        <div style={{
          width: '100%',
          maxWidth: 380
        }}>

          <div style={{ marginBottom: 36 }}>
            <h2 style={{
              fontSize: 28,
              fontWeight: 800,
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-heading)',
              marginBottom: 8
            }}>
              Welcome back <span role="img" aria-label="waving hand">{'\u{1F44B}'}</span>
            </h2>

            <p style={{
              color: 'var(--text-muted)',
              fontSize: 14
            }}>
              Sign in to your account to continue
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="input-group">
              <label htmlFor="username">Username</label>

              <input
                id="username"
                type="text"
                autoComplete="username"
                placeholder="Enter your username"
                value={form.username}
                onChange={e => setForm({
                  ...form,
                  username: e.target.value
                })}
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="password">Password</label>

              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  autoComplete="current-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm({
                    ...form,
                    password: e.target.value
                  })}
                  required
                  style={{ paddingRight: 44 }}
                />

                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    padding: 0
                  }}
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />
                  }
                </button>
              </div>
            </div>

            <button
              className="btn btn-primary"
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                justifyContent: 'center',
                padding: '13px 20px',
                fontSize: 15,
                marginTop: 8,
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading
                ? <>
                    <div
                      className="spinner"
                      style={{ width: 16, height: 16 }}
                    />
                    Signing in...
                  </>
                : 'Sign In'
              }
            </button>

            {slow && (
              <p role="status" className="login-hint">
                Waking up the server. The first sign-in can take about a minute.
              </p>
            )}

          </form>

          <div style={{
            marginTop: 28,
            padding: 16,
            background: 'rgba(99,102,241,0.08)',
            border: '1px solid rgba(99,102,241,0.15)',
            borderRadius: 12
          }}>

            <p style={{
              fontSize: 12,
              color: 'var(--text-muted)',
              marginBottom: 8,
              fontWeight: 600
            }}>
              Demo login
            </p>

            <p style={{
              fontSize: 12,
              color: '#818cf8'
            }}>
              Username: staff · Password: staff123
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}

