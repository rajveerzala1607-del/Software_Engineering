import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Check, AlertCircle, ArrowRight } from 'lucide-react';
import {
  verifyResetCode,
  confirmPasswordResetCode,
  applyEmailVerificationCode,
} from '../../services/authService';
import { useToast } from '../../context/ToastContext';
import AuthLayout from '../../components/auth/AuthLayout';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode') || '';
  const mode = searchParams.get('mode') || 'resetPassword';

  const [verifyingCode, setVerifyingCode] = useState(Boolean(oobCode));
  const [targetEmail, setTargetEmail] = useState('');
  const [codeError, setCodeError] = useState('');
  const [verifiedEmailSuccess, setVerifiedEmailSuccess] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [completed, setCompleted] = useState(false);

  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    async function validateCode() {
      if (!oobCode) {
        setVerifyingCode(false);
        setCodeError(
          'Missing password reset code. Please open the link directly from your Firebase reset email or request a new one.'
        );
        return;
      }

      try {
        if (mode === 'verifyEmail') {
          await applyEmailVerificationCode(oobCode);
          if (active) setVerifiedEmailSuccess(true);
        } else {
          const email = await verifyResetCode(oobCode);
          if (active) setTargetEmail(email);
        }
      } catch (err) {
        if (active) setCodeError(err.message);
      } finally {
        if (active) setVerifyingCode(false);
      }
    }

    validateCode();
    return () => {
      active = false;
    };
  }, [oobCode, mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setSubmitError('New password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setSubmitError('Passwords do not match.');
      return;
    }

    setSubmitError('');
    setSubmitting(true);
    try {
      await confirmPasswordResetCode(oobCode, password);
      setCompleted(true);
      showToast('Your password has been updated. You may now sign in.', 'success');
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Security Action"
      title={mode === 'verifyEmail' ? 'Email Verification' : 'Reset Password'}
      subtitle={
        targetEmail
          ? `Choose a new password for ${targetEmail}.`
          : 'Complete your secure VASTRAA credential update.'
      }
      image="/images/banner-craft.jpg"
    >
      {verifyingCode ? (
        <div className="py-12 text-center border border-champagne-beige bg-pure-white/70">
          <div className="w-8 h-8 mx-auto border border-antique-gold/40 border-t-royal-black rounded-full animate-spin mb-4" />
          <p className="text-[11px] tracking-[0.22em] uppercase text-royal-black/70">
            Validating Security Link…
          </p>
        </div>
      ) : verifiedEmailSuccess ? (
        <div className="p-6 bg-pure-white border border-champagne-beige space-y-4">
          <div className="w-11 h-11 flex items-center justify-center bg-royal-black text-antique-gold">
            <Check className="w-5 h-5" />
          </div>
          <h2 className="font-serif text-2xl text-royal-black">Email Verified</h2>
          <p className="text-xs sm:text-sm text-royal-black/75">
            Your email address has been verified. You may now continue to your VASTRAA account.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
          >
            Continue to Login
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : codeError ? (
        <div className="p-6 bg-pure-white border border-champagne-beige space-y-4">
          <div className="w-11 h-11 flex items-center justify-center border border-red-300 text-red-700">
            <AlertCircle className="w-5 h-5" />
          </div>
          <h2 className="font-serif text-2xl text-royal-black">Link Expired or Invalid</h2>
          <p className="text-xs sm:text-sm text-royal-black/70 leading-relaxed">
            {codeError}
          </p>
          <Link
            to="/forgot-password"
            className="inline-block px-6 py-3 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
          >
            Request New Reset Link
          </Link>
        </div>
      ) : completed ? (
        <div className="p-6 bg-pure-white border border-champagne-beige space-y-4">
          <div className="w-11 h-11 flex items-center justify-center bg-royal-black text-antique-gold">
            <Check className="w-5 h-5" />
          </div>
          <h2 className="font-serif text-2xl text-royal-black">Password Updated</h2>
          <p className="text-xs sm:text-sm text-royal-black/75">
            Your password has been reset successfully. Please sign in with your new credentials.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
          >
            Sign In Now
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <>
          {submitError && (
            <div
              role="alert"
              className="px-4 py-3 bg-red-50 border border-red-200 text-xs text-red-800"
            >
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="reset-password"
                className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5"
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id="reset-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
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

            <div>
              <label
                htmlFor="reset-confirm"
                className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5"
              >
                Confirm New Password
              </label>
              <input
                id="reset-confirm"
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-3.5 py-3 bg-pure-white border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.24em] uppercase font-medium hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-60"
            >
              {submitting ? 'Updating Password…' : 'Update Password'}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
