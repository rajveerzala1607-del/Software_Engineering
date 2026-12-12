import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Lock,
  ShieldCheck,
  Truck,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  MapPin,
  CreditCard,
  Smartphone,
  Landmark,
  Home,
  Briefcase,
  Building2,
  Check,
  Edit3,
  Plus,
  Loader2,
  UserCheck,
  AlertCircle,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useToast } from '../context/ToastContext';
import { createOrder } from '../services/orderService';
import { fetchSavedAddresses, saveUserAddress } from '../services/userService';
import { lookupIndianPincode } from '../services/pincodeService';
import {
  RAZORPAY_PAYMENT_METHODS,
  createServerRazorpayOrder,
  initiateRazorpayModal,
  verifyServerRazorpayPayment,
} from '../services/paymentService';
import Breadcrumbs from '../components/common/Breadcrumbs';
import EmptyState from '../components/common/EmptyState';
import SafeImage from '../components/common/SafeImage';

const ADDRESS_TYPES = [
  { id: 'Home', label: 'Home', icon: Home },
  { id: 'Work', label: 'Work', icon: Briefcase },
  { id: 'Other', label: 'Other', icon: Building2 },
];

const CHECKOUT_STEPS = [
  { step: 1, title: 'Delivery Address' },
  { step: 2, title: 'Payment Method' },
  { step: 3, title: 'Review Order' },
  { step: 4, title: 'Place Order' },
];

function PaymentMethodIcon({ id, className }) {
  const Icon = id === 'upi' ? Smartphone : id === 'netbanking' ? Landmark : CreditCard;
  return <Icon className={className} />;
}

function normalizeIndianPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits.slice(0, 10);
}

function mapAddressRecordToForm(addr) {
  const line1 = (addr.addressLine1 || '').trim();
  let houseNo = (addr.houseNo || '').trim();
  let street = (addr.street || '').trim();

  if (!houseNo && !street && line1) {
    const commaIdx = line1.indexOf(',');
    if (commaIdx > 0 && commaIdx < line1.length - 1) {
      houseNo = line1.slice(0, commaIdx).trim();
      street = line1.slice(commaIdx + 1).trim();
    } else {
      houseNo = line1;
      street = line1;
    }
  }

  return {
    fullName: addr.fullName || '',
    phone: normalizeIndianPhone(addr.phone || ''),
    postalCode: String(addr.postalCode || '').replace(/\D/g, '').slice(0, 6),
    houseNo,
    street,
    landmark: (addr.landmark || addr.addressLine2 || '').trim(),
    city: (addr.city || '').trim(),
    state: (addr.state || '').trim(),
    addressType: ADDRESS_TYPES.some((t) => t.id === (addr.addressType || addr.label))
      ? addr.addressType || addr.label
      : 'Home',
  };
}

export default function CheckoutPage() {
  const { items, summary, giftNote, promoCode, clearCart } = useCart();
  const { user } = useAuth();
  const { format } = useCurrency();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(true);
  const [saveAddressForFuture, setSaveAddressForFuture] = useState(true);

  const [form, setForm] = useState({
    fullName: user?.displayName || '',
    guestEmail: '',
    phone: normalizeIndianPhone(user?.phone || ''),
    postalCode: '',
    houseNo: '',
    street: '',
    landmark: '',
    city: user?.city || '',
    state: '',
    addressType: 'Home',
    deliveryMethod: 'white-glove',
    paymentMethod: 'upi',
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [pincodeStatus, setPincodeStatus] = useState({
    loading: false,
    message: '',
    type: 'idle', // 'idle' | 'success' | 'neutral' | 'error'
  });
  const [savingAddress, setSavingAddress] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stepStatus, setStepStatus] = useState('');
  const [error, setError] = useState('');

  const lastLookedUpPinRef = useRef('');
  const [trackedUid, setTrackedUid] = useState(user?.uid || null);

  if ((user?.uid || null) !== trackedUid) {
    setTrackedUid(user?.uid || null);
    if (!user?.uid) {
      setSavedAddresses([]);
      setSelectedAddressId(null);
      setEditingAddressId(null);
      setShowAddressForm(true);
    } else {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.displayName || '',
        phone: prev.phone || normalizeIndianPhone(user.phone || ''),
        city: prev.city || user.city || '',
      }));
    }
  }

  // Load saved Firestore addresses for signed-in users
  useEffect(() => {
    let active = true;
    if (!user?.uid) {
      return () => {
        active = false;
      };
    }

    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setLoadingAddresses(true);
    });

    fetchSavedAddresses(user.uid)
      .then((list) => {
        if (!active) return;
        setSavedAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(def.id);
          setForm((prev) => ({
            ...prev,
            ...mapAddressRecordToForm(def),
          }));
          setShowAddressForm(false);
        } else {
          setShowAddressForm(true);
        }
      })
      .finally(() => {
        if (active) setLoadingAddresses(false);
      });

    return () => {
      cancelled = true;
      active = false;
    };
  }, [user?.uid]);

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <EmptyState
          eyebrow="Atelier Checkout"
          title="No Creations Selected"
          description="Your shopping bag is currently empty. Add pieces from our archive before proceeding to checkout."
          actionLabel="Explore Collections"
          actionTo="/collections"
        />
      </div>
    );
  }

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (error) setError('');
  };

  const handlePhoneChange = (raw) => {
    const clean = normalizeIndianPhone(raw);
    updateField('phone', clean);
  };

  const handlePincodeChange = async (raw) => {
    const cleanPin = String(raw || '').replace(/\D/g, '').slice(0, 6);
    updateField('postalCode', cleanPin);

    if (cleanPin.length < 6) {
      lastLookedUpPinRef.current = '';
      setPincodeStatus({ loading: false, message: '', type: 'idle' });
      return;
    }

    if (lastLookedUpPinRef.current === cleanPin) return;
    lastLookedUpPinRef.current = cleanPin;

    setPincodeStatus({
      loading: true,
      message: 'Checking PIN code with India Post…',
      type: 'neutral',
    });

    const result = await lookupIndianPincode(cleanPin);
    if (lastLookedUpPinRef.current !== cleanPin) return;

    if (result.found) {
      setForm((prev) => ({
        ...prev,
        city: result.city,
        state: result.state,
      }));
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.city;
        delete next.state;
        delete next.postalCode;
        return next;
      });
      setPincodeStatus({
        loading: false,
        message: `Auto-filled ${result.city}, ${result.state}${result.area ? ` (${result.area})` : ''}`,
        type: 'success',
      });
    } else if (result.reason === 'not_found') {
      setPincodeStatus({
        loading: false,
        message: 'PIN code not recognized. Please verify or enter City and State manually.',
        type: 'error',
      });
    } else {
      setPincodeStatus({
        loading: false,
        message: 'Could not auto-detect city & state right now — please enter them below.',
        type: 'neutral',
      });
    }
  };

  const selectSavedAddressCard = (addr) => {
    setSelectedAddressId(addr.id);
    setEditingAddressId(null);
    setShowAddressForm(false);
    setFieldErrors({});
    setPincodeStatus({ loading: false, message: '', type: 'idle' });
    lastLookedUpPinRef.current = String(addr.postalCode || '').trim();
    setForm((prev) => ({
      ...prev,
      ...mapAddressRecordToForm(addr),
    }));
  };

  const startEditAddress = (addr) => {
    setSelectedAddressId(addr.id);
    setEditingAddressId(addr.id);
    setShowAddressForm(true);
    setFieldErrors({});
    setPincodeStatus({ loading: false, message: '', type: 'idle' });
    lastLookedUpPinRef.current = String(addr.postalCode || '').trim();
    setForm((prev) => ({
      ...prev,
      ...mapAddressRecordToForm(addr),
    }));
  };

  const startNewAddress = () => {
    setSelectedAddressId(null);
    setEditingAddressId(null);
    setShowAddressForm(true);
    setFieldErrors({});
    setPincodeStatus({ loading: false, message: '', type: 'idle' });
    lastLookedUpPinRef.current = '';
    setForm((prev) => ({
      ...prev,
      fullName: user?.displayName || prev.fullName || '',
      phone: normalizeIndianPhone(user?.phone || prev.phone || ''),
      postalCode: '',
      houseNo: '',
      street: '',
      landmark: '',
      city: '',
      state: '',
      addressType: 'Home',
    }));
  };

  const validateAddressForm = () => {
    const errors = {};
    if (!form.fullName.trim()) {
      errors.fullName = 'Please enter the recipient’s full name.';
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      errors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!/^\d{6}$/.test(form.postalCode.trim())) {
      errors.postalCode = 'Enter a valid 6-digit PIN code.';
    }
    if (!form.houseNo.trim()) {
      errors.houseNo = 'Enter your house, flat, or building number.';
    }
    if (!form.street.trim()) {
      errors.street = 'Enter your street, area, or locality.';
    }
    if (!form.city.trim()) {
      errors.city = 'Enter your city or town.';
    }
    if (!form.state.trim()) {
      errors.state = 'Enter your state or union territory.';
    }
    if (!user?.email && form.guestEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.guestEmail.trim())) {
      errors.guestEmail = 'Enter a valid email address for order updates.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleContinueToPayment = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateAddressForm()) {
      setError('Please complete all highlighted delivery address fields before continuing.');
      return;
    }

    // Persist newly added or edited address securely to Firestore if user is signed in
    if (user?.uid && showAddressForm && saveAddressForFuture) {
      setSavingAddress(true);
      try {
        const saved = await saveUserAddress(
          user.uid,
          {
            label: form.addressType,
            addressType: form.addressType,
            fullName: form.fullName.trim(),
            phone: form.phone.trim(),
            houseNo: form.houseNo.trim(),
            street: form.street.trim(),
            landmark: form.landmark.trim(),
            addressLine1: `${form.houseNo.trim()}, ${form.street.trim()}`,
            addressLine2: form.landmark.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            postalCode: form.postalCode.trim(),
            country: 'India',
            isDefault: savedAddresses.length === 0,
          },
          editingAddressId
        );
        const refreshed = await fetchSavedAddresses(user.uid);
        setSavedAddresses(refreshed);
        setSelectedAddressId(saved.id);
        setEditingAddressId(null);
      } catch {
        // Non-blocking: address still stays populated for this checkout session
      } finally {
        setSavingAddress(false);
      }
    }

    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueToReview = () => {
    setError('');
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpEditAddress = () => {
    setError('');
    setShowAddressForm(true);
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceOrder = async () => {
    setError('');
    if (!validateAddressForm()) {
      setCurrentStep(1);
      setShowAddressForm(true);
      setError('Please verify your delivery address fields.');
      return;
    }

    const effectiveEmail = (user?.email || form.guestEmail || '').trim();

    const checkoutPayload = {
      userId: user?.uid || 'guest',
      customer: {
        fullName: form.fullName.trim(),
        email: effectiveEmail,
        phone: form.phone.trim(),
      },
      shippingAddress: {
        addressType: form.addressType,
        label: form.addressType,
        houseNo: form.houseNo.trim(),
        street: form.street.trim(),
        landmark: form.landmark.trim(),
        addressLine1: `${form.houseNo.trim()}, ${form.street.trim()}`,
        addressLine2: form.landmark.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        postalCode: form.postalCode.trim(),
        country: 'India',
      },
      deliveryMethod: form.deliveryMethod,
      paymentMethod: form.paymentMethod,
      giftNote,
      promoCode: promoCode?.code || null,
      currency: 'INR',
      items,
      summary,
    };

    setSubmitting(true);
    setCurrentStep(4);
    try {
      setStepStatus('Creating secure Razorpay order…');
      const rzpOrder = await createServerRazorpayOrder(
        {
          items,
          promoCode: promoCode?.code || null,
          deliveryMethod: form.deliveryMethod,
          userId: user?.uid || 'guest',
        },
        user?.idToken || ''
      );

      setStepStatus('Awaiting Razorpay payment authorization…');
      const rzpResponse = await initiateRazorpayModal({
        keyId: rzpOrder.keyId,
        razorpayOrderId: rzpOrder.razorpayOrderId,
        amountPaise: rzpOrder.amountPaise,
        selectedMethodId: form.paymentMethod,
        customer: checkoutPayload.customer,
      });

      setStepStatus('Verifying cryptographic signature on server…');
      const verification = await verifyServerRazorpayPayment(
        {
          razorpay_order_id: rzpResponse.razorpay_order_id,
          razorpay_payment_id: rzpResponse.razorpay_payment_id,
          razorpay_signature: rzpResponse.razorpay_signature,
          checkoutPayload,
        },
        user?.idToken || ''
      );

      let confirmedOrder = verification.order;
      if (!verification.persistedOnServer) {
        confirmedOrder = await createOrder({
          ...checkoutPayload,
          items: confirmedOrder.items || items,
          summary: confirmedOrder.summary || summary,
          paymentGateway: 'Razorpay',
          paymentStatus: 'Paid',
          verifiedOnServer: true,
          razorpayOrderId: rzpResponse.razorpay_order_id,
          razorpayPaymentId: rzpResponse.razorpay_payment_id,
        });
      }

      clearCart();
      showToast(
        `Payment verified! Order ${confirmedOrder.orderNumber} confirmed by VASTRAA.`,
        'success'
      );
      navigate(`/order-confirmation/${confirmedOrder.orderNumber}`, {
        state: { order: confirmedOrder },
      });
    } catch (err) {
      setCurrentStep(3);
      setError(err.message || 'Unable to verify payment. Please try again.');
    } finally {
      setSubmitting(false);
      setStepStatus('');
    }
  };

  const selectedPaymentObj =
    RAZORPAY_PAYMENT_METHODS.find((m) => m.id === form.paymentMethod) || RAZORPAY_PAYMENT_METHODS[0];
  const fullFormattedAddress = [
    form.houseNo.trim(),
    form.street.trim(),
    form.landmark.trim() ? `Near ${form.landmark.trim()}` : '',
  ]
    .filter(Boolean)
    .join(', ');

  const inputClass = (hasError) =>
    `w-full px-4 py-3 bg-ivory border text-[15px] text-royal-black placeholder:text-royal-black/35 focus:outline-none transition-colors ${
      hasError
        ? 'border-red-500 bg-red-50/40 focus:border-red-600'
        : 'border-champagne-beige focus:border-royal-black'
    }`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: 'Shopping Bag', to: '/cart' },
          { label: 'Checkout' },
        ]}
      />

      {/* Header */}
      <div className="mt-5 mb-8 pb-6 border-b border-champagne-beige flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold-dark mb-1.5">
            VASTRAA Private Client Checkout
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-royal-black">
            Complete Your Order
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {user?.email && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-ivory border border-champagne-beige text-xs text-royal-black/80">
              <UserCheck className="w-3.5 h-3.5 text-antique-gold-dark shrink-0" />
              <span className="truncate max-w-[200px] sm:max-w-xs">{user.email}</span>
            </div>
          )}
          <Link
            to="/cart"
            className="hidden sm:inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-royal-black/70 hover:text-royal-black"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Bag
          </Link>
        </div>
      </div>

      {/* 4-Step Progress Bar */}
      <nav aria-label="Checkout Progress" className="mb-8">
        <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
          {CHECKOUT_STEPS.map((item) => {
            const isCompleted = currentStep > item.step;
            const isActive = currentStep === item.step;
            const canClickBack = isCompleted && !submitting && item.step < 4;

            return (
              <li key={item.step}>
                <button
                  type="button"
                  disabled={!canClickBack}
                  onClick={() => {
                    if (canClickBack) {
                      setError('');
                      setCurrentStep(item.step);
                    }
                  }}
                  className={`w-full flex items-center gap-2.5 p-3 sm:px-4 sm:py-3 border text-left transition-colors ${
                    isActive
                      ? 'bg-royal-black text-ivory border-royal-black'
                      : isCompleted
                      ? 'bg-ivory text-royal-black border-antique-gold/60 hover:border-royal-black cursor-pointer'
                      : 'bg-pure-white text-royal-black/45 border-champagne-beige cursor-default'
                  }`}
                >
                  <span
                    className={`w-6 h-6 shrink-0 flex items-center justify-center text-[11px] font-medium border ${
                      isActive
                        ? 'bg-antique-gold text-royal-black border-antique-gold'
                        : isCompleted
                        ? 'bg-royal-black text-ivory border-royal-black'
                        : 'border-champagne-beige text-royal-black/50'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : item.step}
                  </span>
                  <span className="text-[11px] sm:text-xs tracking-[0.12em] uppercase font-medium truncate">
                    {item.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {error && (
        <div
          role="alert"
          className="mb-6 p-4 bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left: Active Step Content */}
        <div className="lg:col-span-7 space-y-6">
          {/* STEP 1: DELIVERY ADDRESS */}
          {currentStep === 1 && (
            <section className="p-5 sm:p-8 bg-pure-white border border-champagne-beige space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-champagne-beige pb-4">
                <div>
                  <h2 className="font-serif text-2xl text-royal-black">
                    Step 1: Delivery Address
                  </h2>
                  <p className="text-xs text-royal-black/60 mt-1">
                    Select a saved address or enter where we should deliver your order.
                  </p>
                </div>
                <span className="text-[11px] text-royal-black/55">
                  <span className="text-red-600 font-medium">*</span> Required fields
                </span>
              </div>

              {/* Saved Addresses Selector (when signed in) */}
              {loadingAddresses ? (
                <div className="py-6 flex items-center gap-2 text-xs text-royal-black/60">
                  <Loader2 className="w-4 h-4 animate-spin text-antique-gold-dark" />
                  Loading your saved addresses…
                </div>
              ) : (
                savedAddresses.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] tracking-[0.18em] uppercase text-royal-black/65 font-medium">
                        Your Saved Addresses
                      </p>
                      <button
                        type="button"
                        onClick={startNewAddress}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-antique-gold-dark hover:text-royal-black transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add New Address
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {savedAddresses.map((addr) => {
                        const isSelected = selectedAddressId === addr.id && !showAddressForm;
                        const addrType = addr.addressType || addr.label || 'Home';
                        return (
                          <div
                            key={addr.id}
                            className={`p-4 border transition-colors ${
                              isSelected
                                ? 'border-royal-black bg-ivory'
                                : 'border-champagne-beige bg-pure-white hover:border-royal-black/50'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <button
                                type="button"
                                onClick={() => selectSavedAddressCard(addr)}
                                className="flex items-center gap-2 text-left"
                              >
                                <span
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                    isSelected ? 'border-royal-black bg-royal-black' : 'border-royal-black/40'
                                  }`}
                                >
                                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-ivory" />}
                                </span>
                                <span className="px-2 py-0.5 text-[10px] tracking-[0.16em] uppercase bg-champagne-beige/60 text-royal-black font-medium">
                                  {addrType}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => startEditAddress(addr)}
                                className="inline-flex items-center gap-1 text-[11px] text-royal-black/70 hover:text-royal-black underline-offset-2 hover:underline"
                              >
                                <Edit3 className="w-3 h-3" />
                                Edit
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => selectSavedAddressCard(addr)}
                              className="w-full text-left space-y-1 text-xs text-royal-black/75"
                            >
                              <p className="font-medium text-sm text-royal-black">{addr.fullName}</p>
                              <p className="line-clamp-2">
                                {addr.addressLine1}
                                {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                              </p>
                              <p>
                                {addr.city}, {addr.state} — {addr.postalCode}
                              </p>
                              <p className="text-royal-black/60 pt-0.5">
                                Mobile: +91 {normalizeIndianPhone(addr.phone)}
                              </p>
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {!showAddressForm && (
                      <div className="pt-2 flex flex-col sm:flex-row gap-3">
                        <button
                          type="button"
                          onClick={handleContinueToPayment}
                          className="flex-1 py-4 px-6 bg-royal-black text-ivory text-xs tracking-[0.2em] uppercase font-medium hover:bg-antique-gold hover:text-royal-black transition-colors inline-flex items-center justify-center gap-2"
                        >
                          Deliver to This Address
                          <ArrowRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={startNewAddress}
                          className="py-4 px-5 border border-royal-black/30 text-royal-black text-xs tracking-[0.16em] uppercase font-medium hover:border-royal-black transition-colors"
                        >
                          Use Another Address
                        </button>
                      </div>
                    )}
                  </div>
                )
              )}

              {/* Simple Delivery Address Form */}
              {showAddressForm && (
                <form onSubmit={handleContinueToPayment} noValidate className="space-y-5">
                  {savedAddresses.length > 0 && (
                    <div className="flex items-center justify-between pt-2 border-t border-champagne-beige">
                      <p className="text-xs font-medium uppercase tracking-[0.16em] text-royal-black">
                        {editingAddressId ? 'Edit Delivery Address' : 'Enter New Delivery Address'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const fallback =
                            savedAddresses.find((a) => a.id === selectedAddressId) || savedAddresses[0];
                          if (fallback) selectSavedAddressCard(fallback);
                        }}
                        className="text-xs text-antique-gold-dark hover:text-royal-black underline"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="checkout-fullName"
                      className="block text-xs font-medium text-royal-black mb-1.5"
                    >
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="checkout-fullName"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className={inputClass(fieldErrors.fullName)}
                    />
                    {fieldErrors.fullName && (
                      <p className="mt-1.5 text-xs text-red-600">{fieldErrors.fullName}</p>
                    )}
                  </div>

                  {/* Mobile Number (10 digits) + PIN Code (6 digits) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="checkout-phone"
                        className="block text-xs font-medium text-royal-black mb-1.5"
                      >
                        Mobile Number (10 digits) <span className="text-red-600">*</span>
                      </label>
                      <div className="flex">
                        <span className="inline-flex items-center px-3.5 bg-champagne-beige/40 border border-r-0 border-champagne-beige text-sm font-medium text-royal-black/80 select-none">
                          +91
                        </span>
                        <input
                          id="checkout-phone"
                          type="tel"
                          inputMode="numeric"
                          maxLength={14}
                          required
                          autoComplete="tel-national"
                          value={form.phone}
                          onChange={(e) => handlePhoneChange(e.target.value)}
                          placeholder="98200 12345"
                          className={inputClass(fieldErrors.phone)}
                        />
                      </div>
                      {fieldErrors.phone ? (
                        <p className="mt-1.5 text-xs text-red-600">{fieldErrors.phone}</p>
                      ) : (
                        <p className="mt-1 text-[11px] text-royal-black/55">
                          Courier will contact this 10-digit number for delivery.
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-pincode"
                        className="block text-xs font-medium text-royal-black mb-1.5"
                      >
                        PIN Code (6 digits) <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="checkout-pincode"
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          required
                          autoComplete="postal-code"
                          value={form.postalCode}
                          onChange={(e) => handlePincodeChange(e.target.value)}
                          placeholder="e.g. 400001"
                          className={inputClass(fieldErrors.postalCode)}
                        />
                        {pincodeStatus.loading && (
                          <Loader2 className="w-4 h-4 animate-spin text-antique-gold-dark absolute right-3.5 top-1/2 -translate-y-1/2" />
                        )}
                      </div>
                      {fieldErrors.postalCode ? (
                        <p className="mt-1.5 text-xs text-red-600">{fieldErrors.postalCode}</p>
                      ) : pincodeStatus.message ? (
                        <p
                          className={`mt-1 text-[11px] ${
                            pincodeStatus.type === 'success'
                              ? 'text-emerald-700'
                              : pincodeStatus.type === 'error'
                              ? 'text-red-600'
                              : 'text-royal-black/60'
                          }`}
                        >
                          {pincodeStatus.message}
                        </p>
                      ) : (
                        <p className="mt-1 text-[11px] text-royal-black/55">
                          Enter 6 digits to automatically detect City & State.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* House No. / Flat / Building */}
                  <div>
                    <label
                      htmlFor="checkout-houseNo"
                      className="block text-xs font-medium text-royal-black mb-1.5"
                    >
                      House No. / Flat / Building <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="checkout-houseNo"
                      type="text"
                      required
                      value={form.houseNo}
                      onChange={(e) => updateField('houseNo', e.target.value)}
                      placeholder="e.g. Flat 402, Sea Breeze Apartments"
                      className={inputClass(fieldErrors.houseNo)}
                    />
                    {fieldErrors.houseNo && (
                      <p className="mt-1.5 text-xs text-red-600">{fieldErrors.houseNo}</p>
                    )}
                  </div>

                  {/* Street / Area / Locality */}
                  <div>
                    <label
                      htmlFor="checkout-street"
                      className="block text-xs font-medium text-royal-black mb-1.5"
                    >
                      Street / Area / Locality <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="checkout-street"
                      type="text"
                      required
                      value={form.street}
                      onChange={(e) => updateField('street', e.target.value)}
                      placeholder="e.g. Marine Drive, Churchgate"
                      className={inputClass(fieldErrors.street)}
                    />
                    {fieldErrors.street && (
                      <p className="mt-1.5 text-xs text-red-600">{fieldErrors.street}</p>
                    )}
                  </div>

                  {/* Landmark (Optional) */}
                  <div>
                    <label
                      htmlFor="checkout-landmark"
                      className="block text-xs font-medium text-royal-black mb-1.5"
                    >
                      Landmark <span className="text-royal-black/45 font-normal">(Optional)</span>
                    </label>
                    <input
                      id="checkout-landmark"
                      type="text"
                      value={form.landmark}
                      onChange={(e) => updateField('landmark', e.target.value)}
                      placeholder="e.g. Near Oberoi Hotel or Metro Gate 2"
                      className={inputClass(false)}
                    />
                  </div>

                  {/* City & State */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="checkout-city"
                        className="block text-xs font-medium text-royal-black mb-1.5"
                      >
                        City <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="checkout-city"
                        type="text"
                        required
                        autoComplete="address-level2"
                        value={form.city}
                        onChange={(e) => updateField('city', e.target.value)}
                        placeholder="e.g. Mumbai"
                        className={inputClass(fieldErrors.city)}
                      />
                      {fieldErrors.city && (
                        <p className="mt-1.5 text-xs text-red-600">{fieldErrors.city}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-state"
                        className="block text-xs font-medium text-royal-black mb-1.5"
                      >
                        State <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="checkout-state"
                        type="text"
                        required
                        autoComplete="address-level1"
                        value={form.state}
                        onChange={(e) => updateField('state', e.target.value)}
                        placeholder="e.g. Maharashtra"
                        className={inputClass(fieldErrors.state)}
                      />
                      {fieldErrors.state && (
                        <p className="mt-1.5 text-xs text-red-600">{fieldErrors.state}</p>
                      )}
                    </div>
                  </div>

                  {/* Guest-only optional receipt email (never shown if logged in) */}
                  {!user?.email && (
                    <div>
                      <label
                        htmlFor="checkout-guestEmail"
                        className="block text-xs font-medium text-royal-black mb-1.5"
                      >
                        Email for Order Updates <span className="text-royal-black/45 font-normal">(Optional)</span>
                      </label>
                      <input
                        id="checkout-guestEmail"
                        type="email"
                        autoComplete="email"
                        value={form.guestEmail}
                        onChange={(e) => updateField('guestEmail', e.target.value)}
                        placeholder="you@example.com"
                        className={inputClass(fieldErrors.guestEmail)}
                      />
                      {fieldErrors.guestEmail && (
                        <p className="mt-1.5 text-xs text-red-600">{fieldErrors.guestEmail}</p>
                      )}
                    </div>
                  )}

                  {/* Address Type Selector */}
                  <div>
                    <p className="block text-xs font-medium text-royal-black mb-2">
                      Address Type
                    </p>
                    <div className="grid grid-cols-3 gap-3">
                      {ADDRESS_TYPES.map((typeObj) => {
                        const Icon = typeObj.icon;
                        const active = form.addressType === typeObj.id;
                        return (
                          <button
                            key={typeObj.id}
                            type="button"
                            onClick={() => updateField('addressType', typeObj.id)}
                            className={`py-3 px-4 border flex items-center justify-center gap-2 text-xs tracking-[0.14em] uppercase font-medium transition-colors ${
                              active
                                ? 'bg-royal-black text-ivory border-royal-black'
                                : 'bg-ivory text-royal-black border-champagne-beige hover:border-royal-black'
                            }`}
                          >
                            <Icon className={`w-4 h-4 ${active ? 'text-antique-gold' : 'text-antique-gold-dark'}`} />
                            {typeObj.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Save to account checkbox for signed-in patrons */}
                  {user?.uid && (
                    <label className="flex items-center gap-2.5 text-xs text-royal-black/80 cursor-pointer select-none pt-1">
                      <input
                        type="checkbox"
                        checked={saveAddressForFuture}
                        onChange={(e) => setSaveAddressForFuture(e.target.checked)}
                        className="w-4 h-4 accent-royal-black"
                      />
                      <span>Save this address to my VASTRAA account for faster checkout</span>
                    </label>
                  )}

                  <button
                    type="submit"
                    disabled={savingAddress}
                    className="w-full py-4 px-6 bg-royal-black text-ivory text-xs tracking-[0.22em] uppercase font-medium hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
                  >
                    {savingAddress ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving Delivery Address…
                      </>
                    ) : (
                      <>
                        Save & Continue to Payment
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </section>
          )}

          {/* STEP 2: SELECT PAYMENT METHOD */}
          {currentStep === 2 && (
            <section className="p-5 sm:p-8 bg-pure-white border border-champagne-beige space-y-6">
              {/* Compact Confirmed Address Strip with Edit button */}
              <div className="p-4 bg-ivory border border-champagne-beige flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 text-xs text-royal-black/80">
                  <MapPin className="w-4 h-4 text-antique-gold-dark shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-royal-black">
                      Delivering to {form.fullName}{' '}
                      <span className="ml-1.5 px-2 py-0.5 text-[10px] tracking-[0.14em] uppercase bg-champagne-beige/60">
                        {form.addressType}
                      </span>
                    </p>
                    <p className="mt-1">
                      {fullFormattedAddress}, {form.city}, {form.state} — {form.postalCode}
                    </p>
                    <p className="text-royal-black/60 mt-0.5">Mobile: +91 {form.phone}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleJumpEditAddress}
                  className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-antique-gold-dark hover:text-royal-black underline"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Address
                </button>
              </div>

              <div>
                <h2 className="font-serif text-2xl text-royal-black border-b border-champagne-beige pb-3">
                  Step 2: Delivery Option & Payment Method
                </h2>
              </div>

              {/* Delivery Option */}
              <div className="space-y-2.5">
                <p className="text-[11px] tracking-[0.18em] uppercase text-royal-black/65 font-medium">
                  1. Delivery Preference
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      id: 'white-glove',
                      title: 'Insured White-Glove Courier',
                      desc: 'Signature keepsake box with doorstep signature.',
                    },
                    {
                      id: 'salon-pickup',
                      title: 'Private Salon Collection',
                      desc: 'Collect with complimentary fitting at Mumbai / Delhi salon.',
                    },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className={`p-4 border cursor-pointer transition-colors ${
                        form.deliveryMethod === opt.id
                          ? 'border-royal-black bg-ivory'
                          : 'border-champagne-beige hover:border-royal-black/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryMethod"
                        value={opt.id}
                        checked={form.deliveryMethod === opt.id}
                        onChange={(e) => updateField('deliveryMethod', e.target.value)}
                        className="sr-only"
                      />
                      <div className="flex items-center gap-2 text-xs font-medium text-royal-black">
                        <Truck className="w-4 h-4 text-antique-gold-dark" />
                        {opt.title}
                      </div>
                      <p className="text-[11px] text-royal-black/60 mt-1">{opt.desc}</p>
                    </label>
                  ))}
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-3">
                <p className="text-[11px] tracking-[0.18em] uppercase text-royal-black/65 font-medium">
                  2. Select Payment Method (Secured by Razorpay · INR ₹)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {RAZORPAY_PAYMENT_METHODS.map((pm) => {
                    const active = form.paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => updateField('paymentMethod', pm.id)}
                        className={`p-4 text-left border transition-colors ${
                          active
                            ? 'bg-royal-black text-ivory border-royal-black'
                            : 'bg-ivory text-royal-black border-champagne-beige hover:border-royal-black'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 text-xs tracking-[0.14em] uppercase font-medium">
                          <PaymentMethodIcon
                            id={pm.id}
                            className={`w-4 h-4 ${
                              active ? 'text-antique-gold' : 'text-antique-gold-dark'
                            }`}
                          />
                          {pm.label}
                        </div>
                        <p
                          className={`text-[11px] mt-1.5 ${
                            active ? 'text-ivory/75' : 'text-royal-black/60'
                          }`}
                        >
                          {pm.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-royal-black/55">
                  Orders are created and payment signatures are cryptographically verified on our server before confirmation.
                </p>
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="py-4 px-5 border border-champagne-beige text-xs tracking-[0.18em] uppercase text-royal-black hover:border-royal-black transition-colors inline-flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Address
                </button>
                <button
                  type="button"
                  onClick={handleContinueToReview}
                  className="flex-1 py-4 px-6 bg-royal-black text-ivory text-xs tracking-[0.22em] uppercase font-medium hover:bg-antique-gold hover:text-royal-black transition-colors inline-flex items-center justify-center gap-2"
                >
                  Review Your Order
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          )}

          {/* STEP 3 & 4: REVIEW ORDER & PLACE ORDER */}
          {(currentStep === 3 || currentStep === 4) && (
            <section className="p-5 sm:p-8 bg-pure-white border border-champagne-beige space-y-6">
              <div className="border-b border-champagne-beige pb-4">
                <h2 className="font-serif text-2xl text-royal-black">
                  {currentStep === 4 ? 'Step 4: Completing Your Order' : 'Step 3: Review Your Order'}
                </h2>
                <p className="text-xs text-royal-black/60 mt-1">
                  Please check your delivery details, items, and final amount before placing your order.
                </p>
              </div>

              {/* Delivery & Payment Review Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-ivory border border-champagne-beige flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] tracking-[0.2em] uppercase text-antique-gold-dark font-medium">
                        Delivery Address · {form.addressType}
                      </span>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleJumpEditAddress}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-royal-black/75 hover:text-royal-black underline disabled:opacity-40"
                      >
                        <Edit3 className="w-3 h-3" />
                        Edit
                      </button>
                    </div>
                    <p className="font-medium text-sm text-royal-black">{form.fullName}</p>
                    <p className="text-xs text-royal-black/75 mt-1 leading-relaxed">
                      {fullFormattedAddress}
                      <br />
                      {form.city}, {form.state} — {form.postalCode}
                    </p>
                    <p className="text-xs text-royal-black/65 mt-1.5">
                      Mobile: +91 {form.phone}
                    </p>
                    {(user?.email || form.guestEmail) && (
                      <p className="text-xs text-royal-black/65">
                        Email: {user?.email || form.guestEmail}
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-ivory border border-champagne-beige flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] tracking-[0.2em] uppercase text-antique-gold-dark font-medium">
                        Payment & Shipping
                      </span>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => setCurrentStep(2)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-royal-black/75 hover:text-royal-black underline disabled:opacity-40"
                      >
                        <Edit3 className="w-3 h-3" />
                        Edit
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-medium text-royal-black mt-1">
                      <PaymentMethodIcon
                        id={selectedPaymentObj.id}
                        className="w-4 h-4 text-antique-gold-dark"
                      />
                      {selectedPaymentObj.label}
                    </div>
                    <p className="text-xs text-royal-black/65 mt-1">{selectedPaymentObj.subtitle}</p>
                    <div className="mt-3 pt-2.5 border-t border-champagne-beige text-xs text-royal-black/75 flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-antique-gold-dark shrink-0" />
                      <span>
                        {form.deliveryMethod === 'salon-pickup'
                          ? 'Private Salon Collection'
                          : 'Insured White-Glove Courier'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Itemized Review Table */}
              <div className="space-y-3">
                <p className="text-[11px] tracking-[0.18em] uppercase text-royal-black/65 font-medium">
                  Items in Your Order ({items.reduce((acc, i) => acc + i.quantity, 0)})
                </p>
                <div className="divide-y divide-champagne-beige border border-champagne-beige bg-ivory/40">
                  {items.map((item) => (
                    <div key={item.key} className="p-3.5 sm:p-4 flex items-center gap-4">
                      <div className="w-16 aspect-[3/4] bg-champagne-beige/30 shrink-0 overflow-hidden">
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          department={item.department || item.category}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-serif text-base text-royal-black truncate">{item.name}</p>
                        <p className="text-xs text-royal-black/65 mt-0.5">
                          Size: {item.size} · Color: {item.color}
                        </p>
                        <p className="text-xs text-royal-black/75 mt-1">
                          Qty: {item.quantity} × {format(item.priceINR)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-medium text-royal-black">
                          {format(item.priceINR * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setCurrentStep(2)}
                  className="py-4 px-5 border border-champagne-beige text-xs tracking-[0.18em] uppercase text-royal-black hover:border-royal-black transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Payment
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePlaceOrder}
                  className="flex-1 py-4 px-6 bg-royal-black text-ivory text-xs tracking-[0.22em] uppercase font-medium hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {stepStatus || 'Placing & Verifying Order…'}
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Place Order · {format(summary.totalINR)}
                    </>
                  )}
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Right: Persistent Clear Order Summary */}
        <aside className="lg:col-span-5">
          <div className="p-6 sm:p-7 bg-pure-white border border-champagne-beige sticky top-28 space-y-5">
            <div className="flex items-center justify-between border-b border-champagne-beige pb-3">
              <h2 className="font-serif text-2xl text-royal-black">Order Summary</h2>
              <span className="text-xs text-royal-black/60">
                {items.reduce((sum, i) => sum + i.quantity, 0)}{' '}
                {items.reduce((sum, i) => sum + i.quantity, 0) === 1 ? 'Item' : 'Items'}
              </span>
            </div>

            <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="flex gap-3.5 items-center">
                  <div className="w-14 aspect-[3/4] bg-champagne-beige/30 shrink-0 overflow-hidden">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      department={item.department || item.category}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-base text-royal-black truncate">{item.name}</p>
                    <p className="text-[11px] text-royal-black/60">
                      {item.color} · {item.size} · Qty {item.quantity}
                    </p>
                    <p className="text-[11px] text-royal-black/55">
                      {format(item.priceINR)} each
                    </p>
                  </div>
                  <p className="text-sm font-medium text-royal-black shrink-0">
                    {format(item.priceINR * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            {giftNote && (
              <div className="p-3 bg-ivory border border-champagne-beige text-xs text-royal-black/75">
                <span className="block text-[9px] tracking-[0.2em] uppercase text-antique-gold-dark mb-1">
                  Calligraphed Gift Card
                </span>
                “{giftNote}”
              </div>
            )}

            <div className="space-y-2.5 text-sm pt-4 border-t border-champagne-beige">
              <div className="flex justify-between text-royal-black/75">
                <span>Product Subtotal</span>
                <span>{format(summary.subtotalINR)}</span>
              </div>

              <div className="flex justify-between text-royal-black/75">
                <span>Delivery Charges</span>
                <span className={summary.shippingINR === 0 ? 'text-emerald-700 font-medium' : ''}>
                  {summary.shippingINR === 0 ? 'FREE' : format(summary.shippingINR)}
                </span>
              </div>

              <div className="flex justify-between text-royal-black/75">
                <span>
                  Discount
                  {promoCode?.code ? ` (${promoCode.code})` : ''}
                </span>
                <span className={summary.discountINR > 0 ? 'text-antique-gold-dark font-medium' : ''}>
                  {summary.discountINR > 0 ? `−${format(summary.discountINR)}` : format(0)}
                </span>
              </div>

              <div className="flex justify-between pt-3.5 border-t border-champagne-beige text-lg font-medium text-royal-black">
                <span>Final Total</span>
                <span>{format(summary.totalINR)}</span>
              </div>
            </div>

            {currentStep === 3 || currentStep === 4 ? (
              <button
                type="button"
                disabled={submitting}
                onClick={handlePlaceOrder}
                className="w-full py-4 bg-royal-black text-ivory text-xs tracking-[0.22em] uppercase font-medium hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                {submitting
                  ? stepStatus || 'Processing Secure Payment…'
                  : `Place Order · ${format(summary.totalINR)}`}
              </button>
            ) : (
              <p className="p-3 bg-ivory border border-champagne-beige text-xs text-royal-black/65 text-center">
                {currentStep === 1
                  ? 'Complete Step 1 (Delivery Address) to select payment method.'
                  : 'Complete Step 2 (Payment Method) to review and place your order.'}
              </p>
            )}

            <div className="flex items-center justify-center gap-4 pt-1 text-[10px] tracking-[0.16em] uppercase text-royal-black/55">
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3 h-3 text-antique-gold-dark" />
                256-Bit SSL
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-antique-gold-dark" />
                Server Verified
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
