import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import toast from 'react-hot-toast';
import { Film, ShieldCheck, Clock } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-layout">
        <section className="auth-hero">
          <div>
            <div className="auth-brand">
              <div className="auth-brand__mark">
                <Film size={24} />
              </div>
              <div>
                <div className="auth-brand__name">VideoVault</div>
                <div className="auth-brand__tag">Moderation workspace</div>
              </div>
            </div>

            <div className="auth-copy__eyebrow">Sign in</div>
            <h1 className="auth-copy__title">Step back into your review queue.</h1>
            <p className="auth-copy__body">
              Pick up where you left off, review new uploads, and move quickly between playback, moderation, and admin work.
            </p>
          </div>

          <div className="auth-metrics">
            <div className="auth-metric">
              <div>
                <div className="auth-metric__label">Pipeline</div>
                <div className="auth-metric__value">Live processing</div>
              </div>
              <Clock size={18} className="tone-accent" />
            </div>
            <div className="auth-metric">
              <div>
                <div className="auth-metric__label">Playback</div>
                <div className="auth-metric__value">Safe-only streaming</div>
              </div>
              <ShieldCheck size={18} className="tone-success" />
            </div>
          </div>
        </section>

        <section className="auth-panel">
          <div className="auth-panel__header">
            <div className="auth-panel__title">Welcome back</div>
            <div className="auth-panel__body">Use your account to get back into the workspace, or explore the product with one of the demo sign-ins below.</div>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="field-stack">
              <label className="field-label">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="ui-input"
                placeholder="you@example.com"
              />
            </div>
            <div className="field-stack">
              <label className="field-label">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="ui-input"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="ui-button w-full"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider" />

          <p className="auth-footer">
            Don't have an account?{' '}
            <Link to="/register" className="auth-link">Create one</Link>
          </p>
        </section>
      </div>
    </div>
  );
};

export default Login;
