import React, { useState } from 'react';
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

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      console.log('Sending login request to backend...');

      const res = await api.post('/auth/login', {
        username: form.username.trim(),
        password: form.password
      });

      console.log('Login response status:', res.status);

      if (!res.data || !res.data.token) {
        console.error('Unexpected login response:', res.data);
        toast.error('Backend returned an invalid login response.');
        return;
      }

      login(res.data);

      toast.success('Welcome back!');
      navigate('/dashboard');

    } catch (err) {
      console.error('LOGIN ERROR:', err);
      console.error('SERVER RESPONSE:', err.response?.data);
      console.error('HTTP STATUS:', err.response?.status);

      const status = err.response?.status;
      const serverMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.response?.data?.errorMessage;

      if (!err.response) {
        toast.error(
          'Cannot connect to backend. Check the server connection.'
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
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      display: 'flex',
      overflow: 'hidden'
    }}>

      <div style={{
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
            fontFamily: 'Space Grotesk',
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

      <div style={{
        width: 480,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 48,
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
              fontFamily: 'Space Grotesk',
              marginBottom: 8
            }}>
              Welcome back ðŸ‘‹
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
              <label>Username</label>

              <input
                type="text"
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
              <label>Password</label>

              <div style={{ position: 'relative' }}>
                <input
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
              Default Credentials:
            </p>

            <p style={{
              fontSize: 12,
              color: '#818cf8'
            }}>
              Admin: admin / admin123
            </p>

            <p style={{
              fontSize: 12,
              color: '#818cf8'
            }}>
              Staff: staff / staff123
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}

