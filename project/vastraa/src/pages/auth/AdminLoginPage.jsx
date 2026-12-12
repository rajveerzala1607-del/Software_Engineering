import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import AuthLayout from '../../components/auth/AuthLayout';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { adminSignIn, isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.denied) {
      setError('Access denied. Administrator custom claims are required for this area.');
    }
  }, [location.state]);

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your administrator email and password.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const session = await adminSignIn({ email, password });
      showToast(`Administrator session verified for ${session.displayName}.`, 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Restricted Access · Custom Claims Required"
      title="VASTRAA Admin Console"
      subtitle="Sign in with an administrator account provisioned via server-side Firebase Admin SDK custom claims."
      image="/images/banner-craft.jpg"
      dark
    >
      {error && (
        <div
          role="alert"
          className="px-4 py-3 bg-red-950/70 border border-red-500/50 text-xs text-red-200 leading-relaxed"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="block text-[10px] tracking-[0.2em] uppercase text-antique-gold mb-1.5"
          >
            Administrator Email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="director@vastraa.com"
            className="w-full px-3.5 py-3 bg-royal-black border border-ivory/25 text-ivory placeholder:text-ivory/35 text-sm focus:outline-none focus:border-antique-gold"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-[10px] tracking-[0.2em] uppercase text-antique-gold mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter administrator password"
              className="w-full px-3.5 py-3 pr-10 bg-royal-black border border-ivory/25 text-ivory placeholder:text-ivory/35 text-sm focus:outline-none focus:border-antique-gold"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory/50 hover:text-ivory"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 bg-antique-gold text-royal-black text-[11px] tracking-[0.24em] uppercase font-medium hover:bg-ivory transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
        >
          {submitting ? 'Verifying Claims…' : 'Sign In to Admin Console'}
          {!submitting && <ArrowRight className="w-3.5 h-3.5" />}
        </button>
      </form>

      <div className="p-4 border border-ivory/15 bg-ivory/5 text-[11px] text-ivory/70 flex items-start gap-2.5 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-antique-gold shrink-0 mt-0.5" />
        <span>
          Admin accounts cannot be self-registered. Roles are granted exclusively on the server via Firebase Admin SDK (<code className="text-antique-gold">admin: true</code> custom claim) and verified per request.
        </span>
      </div>

      <div className="pt-2 text-xs text-ivory/60 flex items-center justify-between">
        <Link to="/login" className="hover:text-antique-gold transition-colors">
          Client Login
        </Link>
        <Link to="/" className="hover:text-antique-gold transition-colors">
          Return to Storefront
        </Link>
      </div>
    </AuthLayout>
  );
}
