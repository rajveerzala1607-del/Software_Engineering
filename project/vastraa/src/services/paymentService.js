const API_BASE_URL = (import.meta.env.VITE_ADMIN_API_URL || '').replace(/\/$/, '');
const RAZORPAY_SCRIPT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';

export const RAZORPAY_PAYMENT_METHODS = [
  {
    id: 'upi',
    label: 'UPI / QR',
    subtitle: 'GPay, PhonePe, Paytm, BHIM & Instant UPI',
    rzpMethod: 'upi',
  },
  {
    id: 'credit_card',
    label: 'Credit Card',
    subtitle: 'Visa, Mastercard, RuPay, Amex',
    rzpMethod: 'card',
  },
  {
    id: 'debit_card',
    label: 'Debit Card',
    subtitle: 'All Indian & International Debit Cards',
    rzpMethod: 'card',
  },
  {
    id: 'netbanking',
    label: 'Net Banking',
    subtitle: 'HDFC, ICICI, SBI, Axis & 50+ Banks',
    rzpMethod: 'netbanking',
  },
];

export function loadRazorpayCheckoutScript() {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function requireBackendUrl() {
  if (!API_BASE_URL) {
    throw new Error(
      'Payment verification server is not configured (set VITE_ADMIN_API_URL in .env and start the VASTRAA backend server with server-side Razorpay keys).'
    );
  }
  return API_BASE_URL;
}

export async function createServerRazorpayOrder(payload, idToken = '') {
  const baseUrl = requireBackendUrl();
  const headers = { 'Content-Type': 'application/json' };
  if (idToken) headers.Authorization = `Bearer ${idToken}`;

  let res;
  try {
    res = await fetch(`${baseUrl}/api/payments/razorpay/create-order`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      `Unable to reach Razorpay order server at ${baseUrl}. Ensure the backend server is running.`
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Server refused to create Razorpay payment order.');
  }
  return data;
}

export async function verifyServerRazorpayPayment(payload, idToken = '') {
  const baseUrl = requireBackendUrl();
  const headers = { 'Content-Type': 'application/json' };
  if (idToken) headers.Authorization = `Bearer ${idToken}`;

  let res;
  try {
    res = await fetch(`${baseUrl}/api/payments/razorpay/verify`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      'Payment received by gateway, but verification server could not be reached. Please contact concierge with your Razorpay Payment ID.'
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.verified) {
    throw new Error(
      data.error || 'Server payment signature verification failed. Order cannot be confirmed.'
    );
  }
  return data;
}

export async function initiateRazorpayModal({
  keyId,
  razorpayOrderId,
  amountPaise,
  selectedMethodId,
  customer,
}) {
  const loaded = await loadRazorpayCheckoutScript();
  if (!loaded || !window.Razorpay) {
    throw new Error('Could not load Razorpay Checkout SDK. Check your internet connection.');
  }

  const methodCfg = RAZORPAY_PAYMENT_METHODS.find((m) => m.id === selectedMethodId);
  const preferredInstrument = methodCfg?.rzpMethod;

  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: keyId,
      amount: amountPaise,
      currency: 'INR',
      name: 'VASTRAA',
      description: 'THE ART OF INDIAN FASHION',
      order_id: razorpayOrderId,
      prefill: {
        name: customer?.fullName || '',
        email: customer?.email || '',
        contact: customer?.phone || '',
        method: preferredInstrument,
      },
      config: preferredInstrument
        ? {
            display: {
              blocks: {
                selected: {
                  name: `Pay via ${methodCfg.label}`,
                  instruments: [{ method: preferredInstrument }],
                },
              },
              sequence: ['block.selected', 'upi', 'card', 'netbanking'],
              preferences: { show_default_blocks: true },
            },
          }
        : undefined,
      theme: {
        color: '#111111',
      },
      modal: {
        ondismiss: () => reject(new Error('Payment window closed before completion.')),
      },
      handler: (response) => {
        resolve({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });
      },
    });

    rzp.on('payment.failed', (failure) => {
      reject(
        new Error(
          failure?.error?.description || 'Razorpay payment could not be authorized.'
        )
      );
    });

    rzp.open();
  });
}
