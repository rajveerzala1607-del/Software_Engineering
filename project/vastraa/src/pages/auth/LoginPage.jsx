import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import AuthLayout from '../../components/auth/AuthLayout';

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.02 21.17 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.02 14.03c-.25-.74-.39-1.54-.39-2.36s.14-1.62.39-2.36V6.17H1.01C.37 7.45 0 8.88 0 10.36c0 1.48.37 2.91 1.01 4.19l4.01-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.02 2.83 1.01 6.83l4.01 3.14C6 6.94 8.75 4.75 12 4.75Z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const { signIn, signInGoogle, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/account';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const validate = () => {
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!password) {
      return 'Please enter your password.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErr = validate();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const session = await signIn({ email, password, rememberMe });
      if (!session.emailVerified) {
        showToast('Signed in. Please verify your email address in your Account portal.', 'info');
      } else {
        showToast(`Welcome back, ${session.displayName}.`, 'success');
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const session = await signInGoogle({ rememberMe });
      showToast(`Welcome, ${session.displayName}.`, 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Client Concierge"
      title="Sign In to VASTRAA"
      subtitle="Access your Private Circle profile, saved wardrobe, and order archive."
      image="/images/hero-editorial.jpg"
    >
      {error && (
        <div
          role="alert"
          className="px-4 py-3 bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5"
          >
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="patron@vastraa.com"
            className="w-full px-3.5 py-3 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-3.5 py-3 pr-10 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-royal-black/50 hover:text-royal-black"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs pt-1">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none text-royal-black/80">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-3.5 h-3.5 accent-royal-black"
            />
            <span>Remember Me</span>
          </label>

          <Link
            to="/forgot-password"
            className="text-antique-gold-dark hover:text-royal-black underline underline-offset-4"
          >
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting || googleLoading}
          className="w-full py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.24em] uppercase font-medium hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
        >
          {submitting ? 'Signing In…' : 'Login'}
          {!submitting && <ArrowRight className="w-3.5 h-3.5" />}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <span className="flex-1 border-t border-champagne-beige" />
        <span className="px-3 text-[10px] tracking-[0.2em] uppercase text-royal-black/45">
          Or
        </span>
        <span className="flex-1 border-t border-champagne-beige" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={submitting || googleLoading}
        className="w-full py-3 bg-pure-white border border-champagne-beige hover:border-royal-black text-royal-black text-xs tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
      >
        <GoogleGlyph />
        {googleLoading ? 'Connecting Google…' : 'Continue with Google'}
      </button>

      <div className="pt-4 border-t border-champagne-beige flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <span className="text-royal-black/65">
          New to VASTRAA?{' '}
          <Link
            to="/register"
            className="text-royal-black font-medium underline underline-offset-4 hover:text-antique-gold-dark"
          >
            Create Account
          </Link>
        </span>

        <Link
          to="/admin/login"
          className="inline-flex items-center gap-1 text-[10px] tracking-[0.18em] uppercase text-royal-black/50 hover:text-royal-black"
        >
          <Lock className="w-3 h-3 text-antique-gold-dark" />
          Admin Portal
        </Link>
      </div>
    </AuthLayout>
  );
}
