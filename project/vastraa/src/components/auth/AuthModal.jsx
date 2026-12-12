import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Lock, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AuthModal({ isOpen, onClose }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'register'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { signIn, signInGoogle, register, isFirebaseConfigured } = useAuth();
  const { showToast } = useToast();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (phone.replace(/\D/g, '').length < 10) {
        setError('Please enter a valid phone number.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signIn({ email, password, rememberMe });
        showToast('Signed in to your VASTRAA Private Circle.', 'success');
      } else {
        await register({ fullName, email, phone, password });
        showToast('Account created. Please check your inbox to verify your email.', 'success');
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setSubmitting(true);
    try {
      await signInGoogle({ rememberMe });
      showToast('Signed in with Google.', 'success');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-royal-black/65 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md max-h-[92vh] overflow-y-auto bg-ivory text-royal-black border border-champagne-beige shadow-2xl p-7 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 p-2 text-royal-black/60 hover:text-royal-black"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-5">
          <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold-dark mb-1.5">
            The Private Circle
          </p>
          <h2 className="font-serif text-3xl font-normal text-royal-black">
            {mode === 'signin' ? 'Atelier Sign In' : 'Join VASTRAA'}
          </h2>
        </div>

        {!isFirebaseConfigured && (
          <div className="mb-4 p-3 border border-antique-gold/50 bg-antique-gold/10 text-[11px] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-antique-gold-dark shrink-0 mt-0.5" />
            <span>
              Configure <code>VITE_FIREBASE_*</code> in <code>.env</code> to enable Firebase Auth.
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 border-b border-champagne-beige mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
            }}
            className={`pb-2.5 text-[11px] tracking-[0.2em] uppercase transition-colors ${
              mode === 'signin'
                ? 'border-b-2 border-royal-black text-royal-black font-medium'
                : 'text-royal-black/50'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`pb-2.5 text-[11px] tracking-[0.2em] uppercase transition-colors ${
              mode === 'register'
                ? 'border-b-2 border-royal-black text-royal-black font-medium'
                : 'text-royal-black/50'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 px-3.5 py-2.5 bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ananya Sharma"
                  className="w-full px-3.5 py-2.5 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98200 11204"
                  className="w-full px-3.5 py-2.5 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@vastraa.com"
              className="w-full px-3.5 py-2.5 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
            />
          </div>

          <div>
            <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full px-3.5 py-2.5 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
              />
            </div>
          )}

          {mode === 'signin' && (
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-royal-black"
                />
                <span>Remember Me</span>
              </label>
              <Link
                to="/forgot-password"
                onClick={onClose}
                className="text-antique-gold-dark hover:text-royal-black underline"
              >
                Forgot Password?
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-60"
          >
            {submitting
              ? 'Authenticating…'
              : mode === 'signin'
              ? 'Login'
              : 'Create Account'}
          </button>
        </form>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={submitting}
          className="mt-3 w-full py-3 bg-pure-white border border-champagne-beige hover:border-royal-black text-royal-black text-[11px] tracking-[0.18em] uppercase transition-colors disabled:opacity-60"
        >
          Continue with Google
        </button>

        <div className="mt-5 pt-4 border-t border-champagne-beige flex items-center justify-between text-[10px] tracking-[0.16em] uppercase text-royal-black/60">
          <Link to={mode === 'signin' ? '/login' : '/register'} onClick={onClose} className="hover:text-royal-black">
            Open Full Page
          </Link>
          <span className="inline-flex items-center gap-1">
            <Lock className="w-3 h-3 text-antique-gold-dark" />
            Firebase Auth
          </span>
        </div>
      </div>
    </div>
  );
}
