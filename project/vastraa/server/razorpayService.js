import crypto from 'node:crypto';
import { getFirebaseAdmin } from './firebaseAdmin.js';
import { PRODUCTS } from '../src/data/catalog.js';

const DEFAULT_COUPONS = {
  VASTRAA10: { code: 'VASTRAA10', discountPercent: 10, minOrderINR: 0, active: true },
  VASTRAA15: { code: 'VASTRAA15', discountPercent: 15, minOrderINR: 15000, active: true },
  ATELIER15: { code: 'ATELIER15', discountPercent: 15, minOrderINR: 20000, active: true },
  COUTURE20: { code: 'COUTURE20', discountPercent: 20, minOrderINR: 50000, active: true },
};

// In-memory payment intent fallback keyed by razorpayOrderId to bind order totals
const memoryIntents = new Map();

function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  if (!keyId || !keySecret) {
    const err = new Error(
      'Razorpay server credentials (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured on the payment server.'
    );
    err.status = 503;
    throw err;
  }
  return { keyId, keySecret };
}

function getOptionalFirestore() {
  try {
    const admin = getFirebaseAdmin();
    return { admin, db: admin.firestore() };
  } catch {
    return { admin: null, db: null };
  }
}

async function resolveVerifiedCatalogItems(clientItems, db) {
  if (!Array.isArray(clientItems) || clientItems.length === 0) {
    const err = new Error('Cart must contain at least one item.');
    err.status = 400;
    throw err;
  }

  const staticById = new Map(PRODUCTS.map((p) => [p.id, p]));
  const staticBySlug = new Map(PRODUCTS.map((p) => [p.slug, p]));

  const verifiedItems = [];
  let subtotalINR = 0;

  for (const item of clientItems) {
    const qty = Math.floor(Number(item.quantity || 0));
    if (!Number.isFinite(qty) || qty < 1 || qty > 10) {
      const err = new Error(`Invalid quantity for item "${item.name || item.id}".`);
      err.status = 400;
      throw err;
    }

    let authoritativeProduct = null;
    if (db && item.id) {
      try {
        const snap = await db.collection('products').doc(String(item.id)).get();
        if (snap.exists) {
          authoritativeProduct = { id: snap.id, ...snap.data() };
        }
      } catch {
        // Fallback to static catalog
      }
    }

    if (!authoritativeProduct) {
      authoritativeProduct =
        staticById.get(item.id) || staticBySlug.get(item.slug) || null;
    }

    if (!authoritativeProduct) {
      const err = new Error(`Unknown product "${item.name || item.id}" cannot be billed.`);
      err.status = 400;
      throw err;
    }

    const unitPriceINR = Number(authoritativeProduct.priceINR || 0);
    if (!Number.isFinite(unitPriceINR) || unitPriceINR <= 0) {
      const err = new Error(`Invalid server pricing for "${authoritativeProduct.name}".`);
      err.status = 400;
      throw err;
    }

    subtotalINR += unitPriceINR * qty;
    verifiedItems.push({
      key: item.key || `${authoritativeProduct.id}__${item.size || 'Free Size'}__${item.color || 'Signature'}`,
      id: authoritativeProduct.id,
      slug: authoritativeProduct.slug,
      name: authoritativeProduct.name,
      priceINR: unitPriceINR,
      image: authoritativeProduct.images?.[0] || item.image || '',
      size: item.size || 'Free Size',
      color: item.color || 'Signature',
      quantity: qty,
    });
  }

  return { verifiedItems, subtotalINR };
}

async function resolveCouponDiscount(promoCodeRaw, subtotalINR, db) {
  const code = (promoCodeRaw || '').trim().toUpperCase();
  if (!code) return { code: null, discountINR: 0 };

  let coupon = DEFAULT_COUPONS[code] || null;
  if (db) {
    try {
      const q = await db.collection('coupons').where('code', '==', code).limit(1).get();
      if (!q.empty) {
        coupon = q.docs[0].data();
      }
    } catch {
      // Fallback to default coupons
    }
  }

  if (!coupon || coupon.active === false) {
    return { code: null, discountINR: 0 };
  }

  if (subtotalINR < Number(coupon.minOrderINR || 0)) {
    return { code: null, discountINR: 0 };
  }

  const discountINR = Math.round((subtotalINR * Number(coupon.discountPercent || 0)) / 100);
  return { code, discountINR };
}

async function razorpayApiRequest(path, method, keyId, keySecret, body = null) {
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(
      data?.error?.description || `Razorpay API error (${response.status}).`
    );
    err.status = response.status >= 400 && response.status < 500 ? 400 : 502;
    throw err;
  }
  return data;
}

export async function createRazorpayOrderHandler(body, optionalUid = null) {
  const { keyId, keySecret } = getRazorpayCredentials();
  const { admin, db } = getOptionalFirestore();

  const { verifiedItems, subtotalINR } = await resolveVerifiedCatalogItems(body.items, db);
  const { code: appliedPromo, discountINR } = await resolveCouponDiscount(
    body.promoCode,
    subtotalINR,
    db
  );

  const afterDiscount = Math.max(0, subtotalINR - discountINR);
  const shippingINR = subtotalINR === 0 || afterDiscount >= 25000 ? 0 : 1200;
  const totalINR = afterDiscount + shippingINR;
  const amountPaise = Math.round(totalINR * 100);

  if (amountPaise < 100) {
    const err = new Error('Minimum order amount is ₹1.');
    err.status = 400;
    throw err;
  }

  const receipt = `VST-${Date.now().toString(36).toUpperCase()}`;
  const razorpayOrder = await razorpayApiRequest('/orders', 'POST', keyId, keySecret, {
    amount: amountPaise,
    currency: 'INR',
    receipt,
    notes: {
      brand: 'VASTRAA',
      promoCode: appliedPromo || '',
      itemCount: String(verifiedItems.reduce((s, it) => s + it.quantity, 0)),
      userId: optionalUid || body.userId || 'guest',
    },
  });

  const serverSummary = {
    itemCount: verifiedItems.reduce((s, it) => s + it.quantity, 0),
    subtotalINR,
    discountINR,
    shippingINR,
    totalINR,
    freeShippingThresholdINR: 25000,
  };

  const intentRecord = {
    razorpayOrderId: razorpayOrder.id,
    receipt,
    amountPaise,
    amountINR: totalINR,
    currency: 'INR',
    promoCode: appliedPromo,
    items: verifiedItems,
    summary: serverSummary,
    userId: optionalUid || body.userId || 'guest',
    status: 'CREATED',
    createdAtISO: new Date().toISOString(),
  };

  memoryIntents.set(razorpayOrder.id, intentRecord);

  if (db) {
    await db
      .collection('paymentIntents')
      .doc(razorpayOrder.id)
      .set({
        ...intentRecord,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
  }

  return {
    keyId,
    razorpayOrderId: razorpayOrder.id,
    amountPaise,
    amountINR: totalINR,
    currency: 'INR',
    receipt,
    serverSummary,
    promoCode: appliedPromo,
  };
}

export async function verifyRazorpayPaymentHandler(body, optionalUid = null) {
  const { keyId, keySecret } = getRazorpayCredentials();
  const {
    razorpay_order_id: razorpayOrderId,
    razorpay_payment_id: razorpayPaymentId,
    razorpay_signature: razorpaySignature,
    checkoutPayload = {},
  } = body || {};

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    const err = new Error('Missing Razorpay order ID, payment ID, or cryptographic signature.');
    err.status = 400;
    throw err;
  }

  // 1. Cryptographic HMAC-SHA256 verification (timing-safe)
  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const sigBuf = Buffer.from(String(razorpaySignature), 'utf8');
  const expBuf = Buffer.from(expectedSignature, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    const err = new Error('Payment signature verification failed. Order rejected.');
    err.status = 400;
    throw err;
  }

  const { admin, db } = getOptionalFirestore();

  // 2. Retrieve server-created payment intent to protect against amount/replay tampering
  let intent = memoryIntents.get(razorpayOrderId) || null;
  if (!intent && db) {
    const snap = await db.collection('paymentIntents').doc(razorpayOrderId).get();
    if (snap.exists) intent = snap.data();
  }

  if (intent?.status === 'VERIFIED' && intent.orderRecord) {
    return { verified: true, alreadyProcessed: true, order: intent.orderRecord };
  }

  // 3. Cross-check live payment record directly from Razorpay API
  const paymentInfo = await razorpayApiRequest(
    `/payments/${encodeURIComponent(razorpayPaymentId)}`,
    'GET',
    keyId,
    keySecret
  );

  if (paymentInfo.order_id !== razorpayOrderId) {
    const err = new Error('Razorpay payment does not match the created order ID.');
    err.status = 400;
    throw err;
  }

  if (paymentInfo.currency !== 'INR') {
    const err = new Error('Unexpected payment currency. Only INR is accepted.');
    err.status = 400;
    throw err;
  }

  if (intent && Number(paymentInfo.amount) !== Number(intent.amountPaise)) {
    const err = new Error('Captured Razorpay amount does not match server order total.');
    err.status = 400;
    throw err;
  }

  if (!['captured', 'authorized'].includes(paymentInfo.status)) {
    const err = new Error(`Payment not completed on Razorpay (status: ${paymentInfo.status}).`);
    err.status = 400;
    throw err;
  }

  const orderNumber = `VST-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const trackingNumber = `WG-${Math.floor(10000000 + Math.random() * 90000000)}`;
  const estimatedDeliveryISO = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
  const createdAtISO = new Date().toISOString();

  const orderRecord = {
    userId: optionalUid || intent?.userId || checkoutPayload.userId || 'guest',
    customer: {
      fullName: checkoutPayload.customer?.fullName || '',
      email: checkoutPayload.customer?.email || paymentInfo.email || '',
      phone: checkoutPayload.customer?.phone || paymentInfo.contact || '',
    },
    shippingAddress: {
      addressType: checkoutPayload.shippingAddress?.addressType || checkoutPayload.shippingAddress?.label || 'Home',
      label: checkoutPayload.shippingAddress?.label || checkoutPayload.shippingAddress?.addressType || 'Home',
      houseNo: checkoutPayload.shippingAddress?.houseNo || '',
      street: checkoutPayload.shippingAddress?.street || '',
      landmark: checkoutPayload.shippingAddress?.landmark || '',
      addressLine1: checkoutPayload.shippingAddress?.addressLine1 || '',
      addressLine2: checkoutPayload.shippingAddress?.addressLine2 || '',
      city: checkoutPayload.shippingAddress?.city || '',
      state: checkoutPayload.shippingAddress?.state || '',
      postalCode: checkoutPayload.shippingAddress?.postalCode || '',
      country: checkoutPayload.shippingAddress?.country || 'India',
    },
    deliveryMethod: checkoutPayload.deliveryMethod || 'white-glove',
    paymentMethod: paymentInfo.method || checkoutPayload.paymentMethod || 'razorpay',
    paymentGateway: 'Razorpay',
    paymentStatus: 'Paid',
    razorpayOrderId,
    razorpayPaymentId,
    verifiedOnServer: true,
    giftNote: checkoutPayload.giftNote || '',
    promoCode: intent?.promoCode || checkoutPayload.promoCode || null,
    currency: 'INR',
    items: intent?.items || checkoutPayload.items || [],
    summary: intent?.summary || checkoutPayload.summary || {
      subtotalINR: Math.round(Number(paymentInfo.amount) / 100),
      discountINR: 0,
      shippingINR: 0,
      totalINR: Math.round(Number(paymentInfo.amount) / 100),
    },
    orderNumber,
    trackingNumber,
    estimatedDeliveryISO,
    status: 'Atelier Confirmed',
    createdAtISO,
  };

  let savedOrder = { id: orderNumber, ...orderRecord };
  if (db) {
    const docRef = await db.collection('orders').add({
      ...orderRecord,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    savedOrder = { id: docRef.id, ...orderRecord };

    await db.collection('paymentIntents').doc(razorpayOrderId).set(
      {
        status: 'VERIFIED',
        razorpayPaymentId,
        verifiedAtISO: createdAtISO,
        orderId: docRef.id,
        orderNumber,
        orderRecord: savedOrder,
      },
      { merge: true }
    );
  }

  memoryIntents.set(razorpayOrderId, {
    ...(intent || {}),
    status: 'VERIFIED',
    orderRecord: savedOrder,
  });

  return { verified: true, persistedOnServer: Boolean(db), order: savedOrder };
}

export async function trackPublicOrderHandler(orderRefRaw) {
  const ref = decodeURIComponent(orderRefRaw || '').trim();
  if (!ref) {
    const err = new Error('Order ID or Tracking Number is required.');
    err.status = 400;
    throw err;
  }

  const { db } = getOptionalFirestore();
  if (!db) {
    const err = new Error('Order lookup service requires Firebase Admin configuration.');
    err.status = 503;
    throw err;
  }

  let matched = null;
  const directSnap = await db.collection('orders').doc(ref).get();
  if (directSnap.exists) {
    matched = { id: directSnap.id, ...directSnap.data() };
  }

  if (!matched) {
    const byOrderNum = await db
      .collection('orders')
      .where('orderNumber', '==', ref.toUpperCase())
      .limit(1)
      .get();
    if (!byOrderNum.empty) {
      const d = byOrderNum.docs[0];
      matched = { id: d.id, ...d.data() };
    }
  }

  if (!matched) {
    const byTracking = await db
      .collection('orders')
      .where('trackingNumber', '==', ref.toUpperCase())
      .limit(1)
      .get();
    if (!byTracking.empty) {
      const d = byTracking.docs[0];
      matched = { id: d.id, ...d.data() };
    }
  }

  if (!matched) {
    const err = new Error('No order found matching that Order Number or Tracking ID.');
    err.status = 404;
    throw err;
  }

  // Return sanitized order tracking projection (protect sensitive PII)
  return {
    id: matched.id,
    orderNumber: matched.orderNumber,
    trackingNumber: matched.trackingNumber,
    status: matched.status,
    paymentStatus: matched.paymentStatus || 'Paid',
    paymentGateway: matched.paymentGateway || 'Razorpay',
    paymentMethod: matched.paymentMethod || 'upi',
    verifiedOnServer: Boolean(matched.verifiedOnServer),
    deliveryMethod: matched.deliveryMethod || 'white-glove',
    estimatedDeliveryISO: matched.estimatedDeliveryISO,
    createdAtISO: matched.createdAtISO,
    cancelledAtISO: matched.cancelledAtISO || null,
    shippingAddress: {
      city: matched.shippingAddress?.city || '',
      state: matched.shippingAddress?.state || '',
      country: matched.shippingAddress?.country || 'India',
    },
    items: matched.items || [],
    summary: matched.summary || {},
  };
}
