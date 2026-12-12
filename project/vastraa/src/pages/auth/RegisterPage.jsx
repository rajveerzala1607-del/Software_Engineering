import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, MailCheck } from 'lucide-react';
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

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');

  const { register, signInGoogle, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && !registeredEmail) {
      navigate('/account', { replace: true });
    }
  }, [isAuthenticated, registeredEmail, navigate]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validate = () => {
    if (form.fullName.trim().length < 2) {
      return 'Please enter your full name.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Please enter a valid email address.';
    }
    const digitsOnly = form.phone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      return 'Please enter a valid phone number (at least 10 digits).';
    }
    if (form.password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    if (form.password !== form.confirmPassword) {
      return 'Passwords do not match.';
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
      const session = await register({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      setRegisteredEmail(session.email);
      showToast('Account created. Verification email dispatched.', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const session = await signInGoogle({ rememberMe: true });
      showToast(`Welcome to VASTRAA, ${session.displayName}.`, 'success');
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  if (registeredEmail) {
    return (
      <AuthLayout
        eyebrow="Verification Sent"
        title="Verify Your Email"
        subtitle="Your VASTRAA Private Circle profile has been created."
        image="/images/prod-saree-ivory.jpg"
      >
        <div className="p-6 bg-pure-white border border-champagne-beige space-y-4">
          <div className="w-11 h-11 flex items-center justify-center bg-royal-black text-antique-gold">
            <MailCheck className="w-5 h-5" />
          </div>
          <p className="text-sm text-royal-black/80 leading-relaxed">
            We sent a verification link to <strong className="text-royal-black">{registeredEmail}</strong>. Please confirm your inbox link to activate all bespoke services.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="px-6 py-3 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
            >
              Continue to Account
            </button>
            <Link
              to="/login"
              className="px-6 py-3 border border-royal-black text-royal-black text-[11px] tracking-[0.22em] uppercase hover:bg-champagne-beige/40 transition-colors"
            >
              Back to Login
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      eyebrow="The Private Circle"
      title="Create Your Account"
      subtitle="Join VASTRAA for private trunk show previews, order tracking, and bespoke styling."
      image="/images/prod-anarkali-champagne.jpg"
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
            htmlFor="reg-name"
            className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5"
          >
            Full Name *
          </label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            required
            value={form.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            placeholder="Ananya Sharma"
            className="w-full px-3.5 py-2.5 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="reg-email"
              className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5"
            >
              Email Address *
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="ananya@domain.com"
              className="w-full px-3.5 py-2.5 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
            />
          </div>

          <div>
            <label
              htmlFor="reg-phone"
              className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5"
            >
              Phone Number *
            </label>
            <input
              id="reg-phone"
              type="tel"
              autoComplete="tel"
              required
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="+91 98200 11204"
              className="w-full px-3.5 py-2.5 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5"
          >
            Password *
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 pr-10 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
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

        <div>
          <label
            htmlFor="reg-confirm"
            className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5"
          >
            Confirm Password *
          </label>
          <input
            id="reg-confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={form.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            placeholder="Re-enter password"
            className="w-full px-3.5 py-2.5 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || googleLoading}
          className="w-full py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.24em] uppercase font-medium hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
        >
          {submitting ? 'Creating Account…' : 'Create Account'}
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
        onClick={handleGoogle}
        disabled={submitting || googleLoading}
        className="w-full py-3 bg-pure-white border border-champagne-beige hover:border-royal-black text-royal-black text-xs tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
      >
        <GoogleGlyph />
        {googleLoading ? 'Connecting Google…' : 'Sign Up with Google'}
      </button>

      <p className="pt-4 border-t border-champagne-beige text-center text-xs text-royal-black/65">
        Already a member?{' '}
        <Link
          to="/login"
          className="text-royal-black font-medium underline underline-offset-4 hover:text-antique-gold-dark"
        >
          Sign In
        </Link>
      </p>
    </AuthLayout>
  );
}
