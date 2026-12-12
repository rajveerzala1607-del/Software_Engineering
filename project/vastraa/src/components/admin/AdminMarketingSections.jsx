import { useState } from 'react';
import {
  Tag,
  Plus,
  Trash2,
  Star,
  Check,
  EyeOff,
  Image as ImageIcon,
} from 'lucide-react';
import {
  saveAdminCoupon,
  deleteAdminCoupon,
  updateAdminReviewStatus,
  deleteAdminReview,
  saveAdminBanner,
  deleteAdminBanner,
} from '../../services/adminService';
import { useCurrency } from '../../context/CurrencyContext';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../common/ConfirmDialog';

// ==========================================
// 1. COUPONS MANAGEMENT
// ==========================================
export function AdminCouponsSection({ coupons = [], onCouponsChange }) {
  const { format } = useCurrency();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    code: '',
    discountPercent: 10,
    minOrderINR: 15000,
    description: '',
    active: true,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.code.trim()) {
      showToast('Enter a valid promo code.', 'error');
      return;
    }
    setSaving(true);
    try {
      const saved = await saveAdminCoupon(form);
      onCouponsChange([saved, ...coupons]);
      setForm({ code: '', discountPercent: 10, minOrderINR: 15000, description: '', active: true });
      showToast(`Coupon ${saved.code} published.`);
    } catch (err) {
      showToast(err?.message || 'Unable to save coupon.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (coupon) => {
    try {
      const updated = await saveAdminCoupon({ ...coupon, active: !coupon.active });
      onCouponsChange(coupons.map((c) => (c.id === coupon.id ? updated : c)));
      showToast(`${coupon.code} ${updated.active ? 'activated' : 'paused'}.`);
    } catch (err) {
      showToast(err?.message || 'Unable to toggle coupon.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminCoupon(deleteTarget.id);
      onCouponsChange(coupons.filter((c) => c.id !== deleteTarget.id));
      showToast(`Deleted coupon ${deleteTarget.code}.`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err?.message || 'Unable to delete coupon.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-champagne-beige pb-4">
        <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-antique-gold">
          Privileged Offers
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl text-royal-black mt-1">
          Atelier Coupons ({coupons.length})
        </h2>
      </div>

      {/* Create Coupon */}
      <form
        onSubmit={handleSave}
        className="bg-pure-white border border-champagne-beige p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
      >
        <div>
          <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
            Promo Code *
          </label>
          <input
            type="text"
            required
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            placeholder="VASTRAA15"
            className="w-full border border-champagne-beige px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:border-royal-black"
          />
        </div>
        <div>
          <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
            Discount (%) *
          </label>
          <input
            type="number"
            min={1}
            max={80}
            required
            value={form.discountPercent}
            onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
            className="w-full border border-champagne-beige px-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
          />
        </div>
        <div>
          <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
            Min Order (INR)
          </label>
          <input
            type="number"
            min={0}
            value={form.minOrderINR}
            onChange={(e) => setForm({ ...form, minOrderINR: e.target.value })}
            className="w-full border border-champagne-beige px-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
          />
        </div>
        <div>
          <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
            Privilege Note
          </label>
          <input
            type="text"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Bridal salon privilege"
            className="w-full border border-champagne-beige px-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 bg-royal-black text-ivory py-2.5 px-4 font-sans text-[10px] uppercase tracking-[0.18em] hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-50"
        >
          <Plus className="w-3.5 h-3.5" />
          {saving ? 'Adding...' : 'Create Code'}
        </button>
      </form>

      {/* Coupon Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div
            key={c.id}
            className="bg-pure-white border border-champagne-beige p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold tracking-wider text-royal-black">
                  <Tag className="w-3.5 h-3.5 text-antique-gold" />
                  {c.code}
                </span>
                <button
                  type="button"
                  onClick={() => handleToggleActive(c)}
                  className={`px-2.5 py-0.5 text-[10px] font-sans uppercase tracking-[0.15em] border ${
                    c.active
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-ivory border-champagne-beige text-royal-black/50'
                  }`}
                >
                  {c.active ? 'Active' : 'Paused'}
                </button>
              </div>
              <p className="font-serif text-2xl text-royal-black mt-3">
                {c.discountPercent}% OFF
              </p>
              <p className="font-sans text-xs text-royal-black/65 mt-1">
                {c.description || 'Sitewide luxury concierge benefit'}
              </p>
              <p className="font-sans text-[11px] text-royal-black/50 mt-2">
                Minimum order: {format(c.minOrderINR || 0)}
              </p>
            </div>
            <div className="border-t border-champagne-beige/60 pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(c)}
                className="inline-flex items-center gap-1 font-sans text-[10px] uppercase tracking-[0.15em] text-red-700 hover:text-red-900"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Promo Code"
        message={`Remove promo code "${deleteTarget?.code}"? Patrons will no longer be able to apply it at checkout.`}
        confirmLabel="Delete Coupon"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ==========================================
// 2. REVIEWS MODERATION
// ==========================================
export function AdminReviewsSection({ reviews = [], onReviewsChange }) {
  const { showToast } = useToast();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleStatus = async (rev, status) => {
    try {
      await updateAdminReviewStatus(rev.id, status);
      onReviewsChange(reviews.map((r) => (r.id === rev.id ? { ...r, status } : r)));
      showToast(`Review marked as ${status}.`);
    } catch (err) {
      showToast(err?.message || 'Unable to update review.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminReview(deleteTarget.id);
      onReviewsChange(reviews.filter((r) => r.id !== deleteTarget.id));
      showToast('Review deleted.');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err?.message || 'Unable to delete review.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-champagne-beige pb-4">
        <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-antique-gold">
          Client Voices
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl text-royal-black mt-1">
          Reviews Moderation ({reviews.length})
        </h2>
      </div>

      <div className="space-y-4">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-pure-white border border-champagne-beige p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-serif text-base text-royal-black">{rev.productName}</span>
                <span className="inline-flex items-center gap-0.5 text-antique-gold">
                  {Array.from({ length: Number(rev.rating || 5) }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-antique-gold" />
                  ))}
                </span>
                <span
                  className={`px-2 py-0.5 text-[10px] font-sans uppercase tracking-[0.14em] border ${
                    rev.status === 'Approved'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : rev.status === 'Hidden'
                      ? 'bg-ivory border-champagne-beige text-royal-black/50'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  {rev.status || 'Pending'}
                </span>
              </div>
              <p className="font-sans text-xs text-royal-black/80 italic">
                &ldquo;{rev.comment}&rdquo;
              </p>
              <p className="font-sans text-[11px] text-royal-black/50">
                By {rev.customerName} &bull;{' '}
                {rev.createdAtISO
                  ? new Date(rev.createdAtISO).toLocaleDateString('en-IN')
                  : 'Recent'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {rev.status !== 'Approved' && (
                <button
                  type="button"
                  onClick={() => handleStatus(rev, 'Approved')}
                  className="inline-flex items-center gap-1 border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-sans text-[10px] uppercase tracking-[0.14em] text-emerald-800 hover:bg-emerald-100"
                >
                  <Check className="w-3.5 h-3.5" /> Approve
                </button>
              )}
              {rev.status !== 'Hidden' && (
                <button
                  type="button"
                  onClick={() => handleStatus(rev, 'Hidden')}
                  className="inline-flex items-center gap-1 border border-champagne-beige px-3 py-1.5 font-sans text-[10px] uppercase tracking-[0.14em] text-royal-black/75 hover:border-royal-black"
                >
                  <EyeOff className="w-3.5 h-3.5" /> Hide
                </button>
              )}
              <button
                type="button"
                onClick={() => setDeleteTarget(rev)}
                className="p-2 border border-red-200 text-red-700 hover:bg-red-50"
                aria-label="Delete review"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Patron Review"
        message={`Permanently delete the review by "${deleteTarget?.customerName}"?`}
        confirmLabel="Delete Review"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ==========================================
// 3. BANNERS & CAMPAIGNS
// ==========================================
export function AdminBannersSection({ banners = [], onBannersChange }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    ctaLabel: 'Explore Collection',
    targetRoute: '/collections/women',
    image: '/images/hero-editorial.jpg',
    placement: 'Homepage Hero',
    active: true,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Enter a campaign banner headline.', 'error');
      return;
    }
    setSaving(true);
    try {
      const saved = await saveAdminBanner(form);
      onBannersChange([saved, ...banners]);
      setForm({
        title: '',
        subtitle: '',
        ctaLabel: 'Explore Collection',
        targetRoute: '/collections/women',
        image: '/images/hero-editorial.jpg',
        placement: 'Homepage Hero',
        active: true,
      });
      showToast(`Banner "${saved.title}" saved.`);
    } catch (err) {
      showToast(err?.message || 'Unable to save banner.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (banner) => {
    try {
      const updated = await saveAdminBanner({ ...banner, active: !banner.active });
      onBannersChange(banners.map((b) => (b.id === banner.id ? updated : b)));
      showToast(`Banner ${updated.active ? 'published' : 'disabled'}.`);
    } catch (err) {
      showToast(err?.message || 'Unable to update banner.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminBanner(deleteTarget.id);
      onBannersChange(banners.filter((b) => b.id !== deleteTarget.id));
      showToast('Banner deleted.');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err?.message || 'Unable to delete banner.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-champagne-beige pb-4">
        <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-antique-gold">
          Editorial Placements
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl text-royal-black mt-1">
          Campaign Banners ({banners.length})
        </h2>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-pure-white border border-champagne-beige p-5 grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div>
          <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
            Headline *
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Autumn Bridal Couture ’26"
            className="w-full border border-champagne-beige px-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
          />
        </div>
        <div>
          <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
            Subtitle
          </label>
          <input
            type="text"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            placeholder="Handloom Zari & Katan Silks"
            className="w-full border border-champagne-beige px-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
          />
        </div>
        <div>
          <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
            Placement
          </label>
          <select
            value={form.placement}
            onChange={(e) => setForm({ ...form, placement: e.target.value })}
            className="w-full border border-champagne-beige px-3 py-2 text-xs font-sans bg-ivory/40 focus:outline-none"
          >
            <option value="Homepage Hero">Homepage Hero</option>
            <option value="Ethnic Banner">Ethnic Banner</option>
            <option value="Membership Banner">Membership Banner</option>
            <option value="Campaign Strip">Campaign Strip</option>
          </select>
        </div>
        <div>
          <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
            Image Path or URL
          </label>
          <input
            type="text"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="w-full border border-champagne-beige px-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
          />
        </div>
        <div>
          <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
            Target Route
          </label>
          <input
            type="text"
            value={form.targetRoute}
            onChange={(e) => setForm({ ...form, targetRoute: e.target.value })}
            className="w-full border border-champagne-beige px-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 bg-royal-black text-ivory py-2.5 px-4 font-sans text-[10px] uppercase tracking-[0.18em] hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-50"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            {saving ? 'Publishing...' : 'Publish Banner'}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {banners.map((banner) => (
          <div
            key={banner.id}
            className="bg-pure-white border border-champagne-beige overflow-hidden flex flex-col sm:flex-row"
          >
            <div className="sm:w-44 h-44 sm:h-auto bg-champagne-beige/30 shrink-0">
              <img
                src={banner.image}
                alt={banner.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-antique-gold">
                    {banner.placement}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggle(banner)}
                    className={`px-2 py-0.5 text-[10px] uppercase tracking-wider border ${
                      banner.active
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-ivory border-champagne-beige text-royal-black/50'
                    }`}
                  >
                    {banner.active ? 'Live' : 'Draft'}
                  </button>
                </div>
                <h3 className="font-serif text-lg text-royal-black mt-2">{banner.title}</h3>
                {banner.subtitle && (
                  <p className="font-sans text-xs text-royal-black/65 mt-1">{banner.subtitle}</p>
                )}
                <p className="font-mono text-[11px] text-royal-black/45 mt-2">
                  Route: {banner.targetRoute}
                </p>
              </div>
              <div className="flex justify-end border-t border-champagne-beige/60 pt-3">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(banner)}
                  className="inline-flex items-center gap-1 font-sans text-[10px] uppercase tracking-[0.15em] text-red-700 hover:text-red-900"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Campaign Banner"
        message={`Remove editorial banner "${deleteTarget?.title}"?`}
        confirmLabel="Delete Banner"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
