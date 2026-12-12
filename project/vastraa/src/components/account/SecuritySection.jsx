import { useState } from 'react';
import { Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function SecuritySection() {
  const { user, changePassword } = useAuth();
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState(false);

  const isGoogleOnly = user?.providerId === 'google.com';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setUpdated(false);

    if (!currentPassword) {
      setError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setUpdated(true);
      showToast('Your password has been updated securely.', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-pure-white border border-champagne-beige p-6 sm:p-8 space-y-6">
      <div className="border-b border-champagne-beige pb-4">
        <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark">
          Account Security
        </p>
        <h2 className="font-serif text-3xl text-royal-black mt-1">Change Password</h2>
      </div>

      {isGoogleOnly ? (
        <div className="p-5 bg-ivory border border-champagne-beige text-xs text-royal-black/80 leading-relaxed">
          You signed in using <strong>Google Sign-In</strong> ({user?.email}). Password management and two-factor security are handled directly through your Google Account.
        </div>
      ) : (
        <>
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          {updated && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Password updated successfully.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                Current Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 pr-10 bg-ivory border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label={showPass ? 'Hide passwords' : 'Show passwords'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-royal-black/50"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                New Password
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                Confirm New Password
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-60"
            >
              <Lock className="w-3.5 h-3.5" />
              {submitting ? 'Updating Password…' : 'Update Password'}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
