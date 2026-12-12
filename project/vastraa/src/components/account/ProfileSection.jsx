import { useState, useEffect } from 'react';
import { CheckCircle2, Sparkles, Edit3, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function ProfileSection({
  mode = 'view', // 'view' | 'edit'
  onSwitchToEdit,
  stats = {},
}) {
  const { user, updateProfileDetails } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    displayName: user?.displayName || '',
    phone: user?.phone || '',
    city: user?.city || '',
    styleNotes: user?.styleNotes || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm({
      displayName: user?.displayName || '',
      phone: user?.phone || '',
      city: user?.city || '',
      styleNotes: user?.styleNotes || '',
    });
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.displayName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await updateProfileDetails(form);
      showToast('Your VASTRAA profile has been updated.', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'edit') {
    return (
      <div className="bg-pure-white border border-champagne-beige p-6 sm:p-8 space-y-6">
        <div className="border-b border-champagne-beige pb-4">
          <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark">
            Personal Information
          </p>
          <h2 className="font-serif text-3xl text-royal-black mt-1">Edit Profile</h2>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4 max-w-xl">
          <div>
            <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-3.5 py-2.5 bg-champagne-beige/30 border border-champagne-beige text-sm text-royal-black/60 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98200 11204"
                className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
              Preferred Salon City
            </label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Mumbai / New Delhi / London"
              className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
            />
          </div>

          <div>
            <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
              Bespoke Sizing &amp; Style Notes
            </label>
            <textarea
              rows={3}
              value={form.styleNotes}
              onChange={(e) => setForm({ ...form, styleNotes: e.target.value })}
              placeholder="Preferred blouse sleeve length, saree fall/pico finish, jacket fit…"
              className="w-full p-3 bg-ivory border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving Changes…' : 'Save Profile'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: stats.ordersCount ?? 0 },
          { label: 'Wishlist Items', value: stats.wishlistCount ?? 0 },
          { label: 'Shopping Bag', value: stats.cartCount ?? 0 },
          { label: 'Saved Addresses', value: stats.addressesCount ?? 0 },
        ].map((kpi) => (
          <div key={kpi.label} className="p-5 bg-pure-white border border-champagne-beige">
            <p className="text-[10px] tracking-[0.2em] uppercase text-antique-gold-dark">
              {kpi.label}
            </p>
            <p className="font-serif text-3xl text-royal-black mt-1">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Profile Overview Card */}
      <div className="bg-pure-white border border-champagne-beige p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-champagne-beige pb-4">
          <div>
            <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark">
              Patron Profile
            </p>
            <h2 className="font-serif text-3xl text-royal-black mt-1">My Profile</h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-royal-black text-antique-gold text-[10px] tracking-[0.18em] uppercase">
              <Sparkles className="w-3 h-3" />
              {user?.tier || 'Private Circle'}
            </span>
            <button
              type="button"
              onClick={onSwitchToEdit}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 border border-royal-black text-[10px] tracking-[0.18em] uppercase hover:bg-royal-black hover:text-ivory transition-colors"
            >
              <Edit3 className="w-3 h-3" />
              Edit
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-[10px] tracking-[0.18em] uppercase text-royal-black/50">
              Full Name
            </p>
            <p className="text-royal-black font-medium mt-1">{user?.displayName}</p>
          </div>

          <div>
            <p className="text-[10px] tracking-[0.18em] uppercase text-royal-black/50">
              Email Address
            </p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-royal-black">{user?.email}</span>
              {user?.emailVerified && (
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 uppercase tracking-wider">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified
                </span>
              )}
            </div>
          </div>

          <div>
            <p className="text-[10px] tracking-[0.18em] uppercase text-royal-black/50">
              Phone Number
            </p>
            <p className="text-royal-black mt-1">{user?.phone || 'Not added yet'}</p>
          </div>

          <div>
            <p className="text-[10px] tracking-[0.18em] uppercase text-royal-black/50">
              Preferred Salon City
            </p>
            <p className="text-royal-black mt-1">{user?.city || 'Not specified'}</p>
          </div>

          {user?.styleNotes && (
            <div className="sm:col-span-2">
              <p className="text-[10px] tracking-[0.18em] uppercase text-royal-black/50">
                Bespoke Sizing &amp; Style Notes
              </p>
              <p className="text-royal-black/80 mt-1 text-xs leading-relaxed">
                {user.styleNotes}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
