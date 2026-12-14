import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CipherReveal } from '../../animations';
import { SeoHead } from '../../components/common/StateFeedback';

export default function AdminLoginPage() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (admin) return <Navigate to="/admin" replace />;

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <SeoHead title="Admin Login" />
      <div className="w-full max-w-md surface-card rounded-3xl p-8 space-y-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs hover:underline" style={{ color: 'var(--text-secondary)' }}>
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Portfolio
        </Link>

        <div className="space-y-1">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/15 flex items-center justify-center mb-3">
            <Lock className="w-5 h-5 text-indigo-400" />
          </div>
          <CipherReveal text="Admin Access" as="h1" className="font-display text-2xl font-bold" />
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Single-owner authenticated control plane.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent text-sm"
              style={{ borderColor: 'var(--border-subtle)' }}
              placeholder="admin@govindmukhiya.dev"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent text-sm"
              style={{ borderColor: 'var(--border-subtle)' }}
              placeholder="••••••••••••"
            />
          </div>

          {error && <p className="text-xs text-red-400 bg-red-500/10 p-2.5 rounded-xl">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-full text-sm font-semibold text-white cursor-pointer disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
