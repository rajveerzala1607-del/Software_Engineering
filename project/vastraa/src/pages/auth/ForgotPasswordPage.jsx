import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import AuthLayout from '../../components/auth/AuthLayout';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const { sendPasswordReset } = useAuth();
  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
      showToast('Password reset instructions sent to your email.', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Account Recovery"
      title="Forgot Password"
      subtitle="Enter the email registered with VASTRAA and we will dispatch a secure reset link."
      image="/images/prod-dupatta-gold.jpg"
    >
      {sent ? (
        <div className="p-6 bg-pure-white border border-champagne-beige space-y-4">
          <div className="w-11 h-11 flex items-center justify-center bg-royal-black text-antique-gold">
            <MailCheck className="w-5 h-5" />
          </div>
          <h2 className="font-serif text-2xl text-royal-black">Check Your Inbox</h2>
          <p className="text-xs sm:text-sm text-royal-black/75 leading-relaxed">
            If an account exists for <strong className="text-royal-black">{email}</strong>, a password reset link has been sent. Open the link in your email to choose a new password.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setSent(false)}
              className="px-5 py-2.5 border border-royal-black text-[10px] tracking-[0.2em] uppercase hover:bg-royal-black hover:text-ivory transition-colors"
            >
              Send Again
            </button>
            <Link
              to="/login"
              className="px-5 py-2.5 bg-royal-black text-ivory text-[10px] tracking-[0.2em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
            >
              Return to Login
            </Link>
          </div>
        </div>
      ) : (
        <>
          {error && (
            <div
              role="alert"
              className="px-4 py-3 bg-red-50 border border-red-200 text-xs text-red-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5"
              >
                Registered Email Address
              </label>
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patron@vastraa.com"
                className="w-full px-3.5 py-3 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.24em] uppercase font-medium hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              {submitting ? 'Sending Link…' : 'Send Reset Link'}
              {!submitting && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </form>
        </>
      )}

      <div className="pt-4 border-t border-champagne-beige">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs text-royal-black/70 hover:text-royal-black"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
      </div>
    </AuthLayout>
  );
}
