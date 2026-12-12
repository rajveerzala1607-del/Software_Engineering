import { useState, useRef } from 'react';
import { MapPin, Plus, Trash2, Edit3, Star, Loader2 } from 'lucide-react';
import {
  saveUserAddress,
  deleteUserAddress,
  setDefaultUserAddress,
} from '../../services/userService';
import { lookupIndianPincode } from '../../services/pincodeService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import EmptyState from '../common/EmptyState';

function normalizeIndianPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits.slice(0, 10);
}

const EMPTY_FORM = {
  label: 'Home',
  addressType: 'Home',
  fullName: '',
  phone: '',
  houseNo: '',
  street: '',
  landmark: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

export default function AddressesSection({
  addresses = [],
  onAddressesChange,
}) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [pinStatus, setPinStatus] = useState({ loading: false, text: '' });
  const [saving, setSaving] = useState(false);
  const lastPinRef = useRef('');

  const openNewForm = () => {
    setEditingId(null);
    setFieldErrors({});
    setPinStatus({ loading: false, text: '' });
    lastPinRef.current = '';
    setForm({
      ...EMPTY_FORM,
      fullName: user?.displayName || '',
      phone: normalizeIndianPhone(user?.phone || ''),
      isDefault: addresses.length === 0,
    });
    setFormOpen(true);
  };

  const openEditForm = (addr) => {
    const line1 = (addr.addressLine1 || '').trim();
    let houseNo = (addr.houseNo || '').trim();
    let street = (addr.street || '').trim();
    if (!houseNo && !street && line1) {
      const idx = line1.indexOf(',');
      if (idx > 0 && idx < line1.length - 1) {
        houseNo = line1.slice(0, idx).trim();
        street = line1.slice(idx + 1).trim();
      } else {
        houseNo = line1;
        street = line1;
      }
    }

    setEditingId(addr.id);
    setFieldErrors({});
    setPinStatus({ loading: false, text: '' });
    lastPinRef.current = String(addr.postalCode || '').trim();
    setForm({
      label: addr.addressType || addr.label || 'Home',
      addressType: addr.addressType || addr.label || 'Home',
      fullName: addr.fullName || '',
      phone: addr.country === 'India' || !addr.country ? normalizeIndianPhone(addr.phone || '') : (addr.phone || ''),
      houseNo,
      street,
      landmark: addr.landmark || addr.addressLine2 || '',
      city: addr.city || '',
      state: addr.state || '',
      postalCode: addr.postalCode || '',
      country: addr.country || 'India',
      isDefault: Boolean(addr.isDefault),
    });
    setFormOpen(true);
  };

  const handlePincodeInput = async (rawPin) => {
    const isIndia = form.country === 'India';
    const nextPin = isIndia ? String(rawPin || '').replace(/\D/g, '').slice(0, 6) : rawPin;
    setForm((prev) => ({ ...prev, postalCode: nextPin }));
    if (fieldErrors.postalCode) setFieldErrors((prev) => ({ ...prev, postalCode: '' }));

    if (!isIndia || nextPin.length < 6) {
      lastPinRef.current = '';
      setPinStatus({ loading: false, text: '' });
      return;
    }

    if (lastPinRef.current === nextPin) return;
    lastPinRef.current = nextPin;
    setPinStatus({ loading: true, text: 'Checking PIN code…' });
    const res = await lookupIndianPincode(nextPin);
    if (lastPinRef.current !== nextPin) return;

    if (res.found) {
      setForm((prev) => ({ ...prev, city: res.city, state: res.state }));
      setFieldErrors((prev) => ({ ...prev, city: '', state: '', postalCode: '' }));
      setPinStatus({ loading: false, text: `Auto-filled ${res.city}, ${res.state}` });
    } else {
      setPinStatus({
        loading: false,
        text: 'Could not auto-detect city & state — please enter manually.',
      });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'Full name is required.';
    if (form.country === 'India') {
      if (!/^\d{10}$/.test(normalizeIndianPhone(form.phone))) {
        errs.phone = 'Enter a valid 10-digit Indian mobile number.';
      }
      if (!/^\d{6}$/.test((form.postalCode || '').trim())) {
        errs.postalCode = 'Enter a valid 6-digit Indian PIN code.';
      }
    } else if (!form.phone.trim()) {
      errs.phone = 'Phone number is required.';
    }
    if (!form.houseNo.trim()) errs.houseNo = 'Enter house, flat, or building number.';
    if (!form.street.trim()) errs.street = 'Enter street, area, or locality.';
    if (!form.city.trim()) errs.city = 'City is required.';
    if (!form.state.trim()) errs.state = 'State is required.';

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      const payload = {
        ...form,
        label: form.addressType || form.label || 'Home',
        addressType: form.addressType || form.label || 'Home',
        addressLine1: `${form.houseNo.trim()}, ${form.street.trim()}`,
        addressLine2: form.landmark.trim(),
      };
      const saved = await saveUserAddress(user.uid, payload, editingId);
      onAddressesChange?.((prev) => {
        const cleared = saved.isDefault
          ? prev.map((a) => ({ ...a, isDefault: false }))
          : prev;
        if (editingId) {
          return cleared.map((a) => (a.id === editingId ? saved : a));
        }
        return [saved, ...cleared];
      });
      setFormOpen(false);
      setEditingId(null);
      showToast(editingId ? 'Delivery address updated.' : 'New delivery address saved.', 'success');
    } catch (err) {
      showToast(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteUserAddress(user.uid, id);
      onAddressesChange?.((prev) => prev.filter((a) => a.id !== id));
      showToast('Address removed.');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await setDefaultUserAddress(user.uid, id);
      onAddressesChange?.((prev) =>
        prev.map((a) => ({ ...a, isDefault: a.id === id }))
      );
      showToast('Default delivery address updated.', 'success');
    } catch (err) {
      showToast(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark">
            Delivery Book
          </p>
          <h2 className="font-serif text-3xl text-royal-black">Saved Addresses</h2>
        </div>
        {!formOpen && (
          <button
            type="button"
            onClick={openNewForm}
            className="inline-flex items-center gap-2 px-5 py-3 bg-royal-black text-ivory text-[10px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Address
          </button>
        )}
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="bg-pure-white border border-champagne-beige p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-champagne-beige pb-3">
            <h3 className="font-serif text-2xl text-royal-black">
              {editingId ? 'Edit Delivery Address' : 'Add Delivery Address'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-xs uppercase tracking-wider text-royal-black/60 hover:text-royal-black"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                Address Type
              </label>
              <select
                value={form.addressType}
                onChange={(e) => setForm({ ...form, addressType: e.target.value, label: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
              >
                <option value="Home">Home</option>
                <option value="Work">Work</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => {
                  setForm({ ...form, fullName: e.target.value });
                  if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: '' }));
                }}
                className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
              />
              {fieldErrors.fullName && <p className="mt-1 text-xs text-red-600">{fieldErrors.fullName}</p>}
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => {
                  const val = form.country === 'India' ? normalizeIndianPhone(e.target.value) : e.target.value;
                  setForm({ ...form, phone: val });
                  if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                }}
                placeholder={form.country === 'India' ? '10-digit mobile number' : '+44...'}
                className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
              />
              {fieldErrors.phone && <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                House No. / Flat / Building *
              </label>
              <input
                type="text"
                required
                value={form.houseNo}
                onChange={(e) => {
                  setForm({ ...form, houseNo: e.target.value });
                  if (fieldErrors.houseNo) setFieldErrors((p) => ({ ...p, houseNo: '' }));
                }}
                placeholder="Flat 402, Sea Breeze Apartments"
                className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
              />
              {fieldErrors.houseNo && <p className="mt-1 text-xs text-red-600">{fieldErrors.houseNo}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                Street / Area / Locality *
              </label>
              <input
                type="text"
                required
                value={form.street}
                onChange={(e) => {
                  setForm({ ...form, street: e.target.value });
                  if (fieldErrors.street) setFieldErrors((p) => ({ ...p, street: '' }));
                }}
                placeholder="14 Altamount Road, Cumballa Hill"
                className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
              />
              {fieldErrors.street && <p className="mt-1 text-xs text-red-600">{fieldErrors.street}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                Landmark (Optional)
              </label>
              <input
                type="text"
                value={form.landmark}
                onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                placeholder="Near Metro Gate or Temple"
                className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                PIN / Postal Code *
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  maxLength={form.country === 'India' ? 6 : 12}
                  value={form.postalCode}
                  onChange={(e) => handlePincodeInput(e.target.value)}
                  placeholder={form.country === 'India' ? '6-digit PIN code' : 'Postal code'}
                  className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
                />
                {pinStatus.loading && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-antique-gold-dark absolute right-3 top-1/2 -translate-y-1/2" />
                )}
              </div>
              {fieldErrors.postalCode ? (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.postalCode}</p>
              ) : (
                pinStatus.text && <p className="mt-1 text-[11px] text-royal-black/60">{pinStatus.text}</p>
              )}
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                Country *
              </label>
              <select
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
              >
                <option value="India">India</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="United States">United States</option>
                <option value="United Arab Emirates">United Arab Emirates</option>
                <option value="Singapore">Singapore</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                City *
              </label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => {
                  setForm({ ...form, city: e.target.value });
                  if (fieldErrors.city) setFieldErrors((p) => ({ ...p, city: '' }));
                }}
                className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
              />
              {fieldErrors.city && <p className="mt-1 text-xs text-red-600">{fieldErrors.city}</p>}
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                State *
              </label>
              <input
                type="text"
                required
                value={form.state}
                onChange={(e) => {
                  setForm({ ...form, state: e.target.value });
                  if (fieldErrors.state) setFieldErrors((p) => ({ ...p, state: '' }));
                }}
                className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
              />
              {fieldErrors.state && <p className="mt-1 text-xs text-red-600">{fieldErrors.state}</p>}
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-royal-black/80 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
              className="accent-royal-black"
            />
            Set as default delivery address
          </label>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving Address…' : 'Save Delivery Address'}
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 && !formOpen ? (
        <EmptyState
          icon={MapPin}
          eyebrow="Address Book"
          title="No Saved Addresses Yet"
          description="Save multiple delivery destinations for effortless white-glove checkout."
          actionLabel="Add First Address"
          onAction={openNewForm}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`p-6 bg-pure-white border flex flex-col justify-between space-y-4 ${
                addr.isDefault ? 'border-antique-gold' : 'border-champagne-beige'
              }`}
            >
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] tracking-[0.22em] uppercase text-antique-gold-dark font-medium">
                    {addr.label}
                  </span>
                  {addr.isDefault && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-royal-black text-antique-gold text-[9px] tracking-[0.18em] uppercase">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      Default
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-royal-black">{addr.fullName}</p>
                <p className="text-royal-black/75">{addr.addressLine1}</p>
                {addr.addressLine2 && (
                  <p className="text-royal-black/75">{addr.addressLine2}</p>
                )}
                <p className="text-royal-black/75">
                  {addr.city}, {addr.state} {addr.postalCode}
                </p>
                <p className="text-royal-black/75">{addr.country}</p>
                <p className="text-royal-black/60 pt-1">{addr.phone}</p>
              </div>

              <div className="pt-3 border-t border-champagne-beige/70 flex flex-wrap items-center gap-3 text-[10px] tracking-[0.18em] uppercase">
                <button
                  type="button"
                  onClick={() => openEditForm(addr)}
                  className="inline-flex items-center gap-1 text-royal-black hover:text-antique-gold-dark"
                >
                  <Edit3 className="w-3 h-3" />
                  Edit
                </button>
                {!addr.isDefault && (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(addr.id)}
                    className="text-antique-gold-dark hover:text-royal-black"
                  >
                    Set Default
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(addr.id)}
                  className="inline-flex items-center gap-1 text-red-700 hover:text-red-900 ml-auto"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
