import { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { LOCATIONS } from '../data/seed';
import { useMarketplace } from '../store/MarketplaceContext';
import type { UserRole } from '../types/marketplace';

export function LoginPage() {
  const { loginDemo, switchDemoAccount, navigate } = useMarketplace();
  const [email, setEmail] = useState('maya.lin@demo.trove');
  const [password, setPassword] = useState('demo-only');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginDemo(email);
    if (!res.ok) {
      setError(res.error ?? 'Could not sign in.');
      return;
    }
    navigate('home');
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-ink">Sign in to Trove</h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Access your messages, negotiations, saved items, and listings.
        </p>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>
            Frontend-only demonstration: passwords are not verified and this does not provide real authentication or security.
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-ink">
              Email or username
            </label>
            <input
              id="login-email"
              type="text"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setPassword(password);
                setError('');
              }}
              className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
              required
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-pass" className="block text-sm font-medium text-ink">
                Password (demo only)
              </label>
              <button
                type="button"
                onClick={() => navigate('forgot-password')}
                className="cursor-pointer text-xs font-medium text-brand hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <input
              id="login-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
            />
          </div>

          {error && <p className="text-xs text-red-700">{error}</p>}

          <button
            type="submit"
            className="w-full cursor-pointer rounded-lg bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
          >
            Sign In
          </button>
        </form>

        <div className="mt-6 border-t border-line pt-5">
          <p className="text-xs font-medium text-ink-muted">Quick demo account switcher</p>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                switchDemoAccount('buyer');
                navigate('buyer-dashboard');
              }}
              className="cursor-pointer rounded-lg border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink hover:border-brand hover:text-brand"
            >
              Buyer Demo (Maya)
            </button>
            <button
              type="button"
              onClick={() => {
                switchDemoAccount('seller');
                navigate('seller-dashboard');
              }}
              className="cursor-pointer rounded-lg border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink hover:border-brand hover:text-brand"
            >
              Seller Demo (David)
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-ink-secondary">
          New to Trove?{' '}
          <button
            type="button"
            onClick={() => navigate('signup')}
            className="cursor-pointer font-semibold text-brand hover:underline"
          >
            Create an account
          </button>
        </p>
      </div>
    </div>
  );
}

export function SignUpPage() {
  const { registerUser, navigate } = useMarketplace();
  const selectableLocations = LOCATIONS.filter((l) => l !== 'All Locations');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('buyer');
  const [location, setLocation] = useState(selectableLocations[0]);
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = registerUser({ fullName, username, email, role, location, bio });
    if (!res.ok) {
      setError(res.error ?? 'Could not create account.');
      return;
    }
    navigate(role === 'seller' ? 'seller-dashboard' : 'buyer-dashboard');
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-ink">Create a demo account</h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Set up your local buyer or seller profile. Saved only in browser localStorage.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="su-name" className="block text-sm font-medium text-ink">
                Full name
              </label>
              <input
                id="su-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Morgan"
                className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
                required
              />
            </div>
            <div>
              <label htmlFor="su-user" className="block text-sm font-medium text-ink">
                Username
              </label>
              <input
                id="su-user"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="alexm"
                className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="su-email" className="block text-sm font-medium text-ink">
              Email address
            </label>
            <input
              id="su-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="alex@example.com"
              className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="su-loc" className="block text-sm font-medium text-ink">
                City / Location
              </label>
              <select
                id="su-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
              >
                {selectableLocations.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="block text-sm font-medium text-ink">Account type</span>
              <div className="mt-1 grid grid-cols-2 gap-1 rounded-lg bg-surface-muted p-1">
                {(['buyer', 'seller'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`cursor-pointer rounded-md py-1.5 text-xs font-medium capitalize ${
                      role === r ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="su-bio" className="block text-sm font-medium text-ink">
              Short biography (optional)
            </label>
            <textarea
              id="su-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell neighbors what you like to buy or sell."
              className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          {error && <p className="text-xs text-red-700">{error}</p>}

          <button
            type="submit"
            className="w-full cursor-pointer rounded-lg bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
          >
            Create Local Demo Account
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-ink-secondary">
          Already have a demo account?{' '}
          <button
            type="button"
            onClick={() => navigate('login')}
            className="cursor-pointer font-semibold text-brand hover:underline"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { navigate } = useMarketplace();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-ink">Reset password</h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Simulated frontend password reset flow — no real emails are sent.
        </p>

        {submitted ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-brand-soft p-4 text-sm text-brand">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              Reset link simulated
            </div>
            <p className="mt-1 text-xs">
              In a live platform, reset instructions would be emailed to {email}. For this prototype, return to Login and use any demo account.
            </p>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="mt-4 cursor-pointer rounded-lg bg-brand px-4 py-2 text-xs font-medium text-white"
            >
              Back to Login
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="mt-5 space-y-4"
          >
            <div>
              <label htmlFor="fp-email" className="block text-sm font-medium text-ink">
                Email address
              </label>
              <input
                id="fp-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full cursor-pointer rounded-lg bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
            >
              Send Demo Reset Link
            </button>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="w-full cursor-pointer rounded-lg border border-line py-2 text-sm font-medium text-ink hover:bg-surface-muted"
            >
              Back to Login
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
