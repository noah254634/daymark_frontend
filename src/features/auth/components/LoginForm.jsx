import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import SEOHead from '../../../components/SEOHead';

export default function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [fields, setFields] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!fields.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email))
      errs.email = 'Enter a valid email address';
    if (!fields.password) errs.password = 'Password is required';
    return errs;
  };

  const handleChange = (e) => {
    setFields((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await login({ email: fields.email, password: fields.password });
      const requestedPath = location.state?.from?.pathname;
      const destination = requestedPath?.startsWith('/newsroom/')
        ? `${requestedPath}${location.state.from.search || ''}`
        : '/newsroom';
      navigate(destination, { replace: true });
    } catch (err) {
      setServerError(err?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Newsroom Sign In | Daymark"
        description="Sign in to access the Daymark Newsroom."
        url={null}
        robots="noindex,nofollow"
      />
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-paper)] px-4">
      <div className="w-full max-w-md">
        {/* Masthead-style header */}
        <div className="text-center mb-10">
          <Link to="/" className="inline-block font-serif text-4xl font-bold tracking-tight text-[var(--color-ink)]">
            DAYMARK
          </Link>
          <p className="mt-2 text-sm text-gray-500 uppercase tracking-widest">Newsroom Access</p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white border border-gray-200 rounded-sm shadow-sm p-8 space-y-5"
        >
          <h1 className="font-serif text-2xl font-semibold text-[var(--color-ink)]">Sign in</h1>

          {serverError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xs px-4 py-3" role="alert">
              {serverError}
            </div>
          )}

          <Input
            label="Email address"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={fields.email}
            onChange={handleChange}
            error={errors.email}
            placeholder="you@example.com"
          />

          <Input
            label="Password"
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={fields.password}
            onChange={handleChange}
            error={errors.password}
            placeholder="••••••••"
          />

          <Button
            type="submit"
            variant="savanna"
            size="lg"
            className="w-full"
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>

          <p className="text-xs text-center text-gray-500">
            Only authorised Daymark staff may access the Newsroom.
          </p>
        </form>

        <div className="text-center mt-6">
          <Link to="/" className="text-sm text-gray-500 hover:text-[var(--color-savanna)] transition-colors">
            ← Back to Daymark News
          </Link>
        </div>
      </div>
    </div>
    </>
  );
}
