import {
  collection,
  getDocs,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from '../config/firebase';
import { PRODUCTS } from '../data/catalog';

const ADMIN_API_URL = import.meta.env.VITE_ADMIN_API_URL || '';

const DEFAULT_COUPONS = [
  { id: 'cpn-1', code: 'VASTRAA10', discountPercent: 10, description: 'Welcome Atelier Privilege', active: true, minOrderINR: 15000 },
  { id: 'cpn-2', code: 'ATELIER15', discountPercent: 15, description: 'Private Circle Couture Privilege', active: true, minOrderINR: 50000 },
];

const DEFAULT_BANNERS = [
  {
    id: 'bnr-1',
    title: 'DISCOVER YOUR STYLE',
    subtitle: 'Where Indian Heritage Meets Modern Fashion.',
    ctaLabel: 'Shop Men / Shop Women',
    targetRoute: '/collections',
    image: '/images/hero-editorial.jpg',
    active: true,
    placement: 'Hero',
  },
  {
    id: 'bnr-2',
    title: 'Noor-e-Banaras & Dastoor Couture',
    subtitle: 'Handwoven Katan Silk & Zardozi Craftsmanship',
    ctaLabel: 'Explore Ethnic Couture',
    targetRoute: '/collections/bridal',
    image: '/images/banner-craft.jpg',
    active: true,
    placement: 'Ethnic Campaign',
  },
];

const DEFAULT_REVIEWS = [
  {
    id: 'rev-1',
    productName: 'Chandni Banarasi Tissue Saree',
    customerName: 'Ananya Deshmukh',
    rating: 5,
    comment: 'The kadhua zari finish and drape weight are truly heirloom quality.',
    status: 'Approved',
    createdAtISO: '2026-11-18T10:00:00.000Z',
  },
  {
    id: 'rev-2',
    productName: 'Maharaja Slate Jodhpuri Blazer',
    customerName: 'Rohan Malhotra',
    rating: 5,
    comment: 'Impeccable shoulder architecture. Wore it to our Udaipur reception.',
    status: 'Approved',
    createdAtISO: '2026-11-26T14:30:00.000Z',
  },
  {
    id: 'rev-3',
    productName: 'Jaipur Velvet & Zari Palace Mojari',
    customerName: 'Meera Nair',
    rating: 4,
    comment: 'Very comfortable cushioned leather sole and authentic embroidery.',
    status: 'Pending',
    createdAtISO: '2026-12-03T09:15:00.000Z',
  },
];

const DEFAULT_SETTINGS = {
  brandName: 'VASTRAA',
  tagline: 'THE ART OF INDIAN FASHION',
  freeShippingThresholdINR: 25000,
  conciergeEmail: 'concierge@vastraa.com',
  conciergePhone: '+91 22 4890 1200',
  maintenanceMode: false,
  privatePreviewAccess: true,
};

async function callAdminApi(path, method, idToken, body = null) {
  if (!ADMIN_API_URL || !idToken) return null;

  const res = await fetch(`${ADMIN_API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const errPayload = await res.json().catch(() => ({}));
    throw new Error(errPayload.error || `Server rejected admin request (${res.status}).`);
  }
  return await res.json();
}

export async function uploadProductImages(files, slug = 'creation') {
  const fileArray = Array.from(files || []);
  if (!fileArray.length) return [];

  if (!isFirebaseConfigured || !storage) {
    throw new Error('Firebase Storage is not configured. Add VITE_FIREBASE_* keys in .env to upload files.');
  }

  const safeSlug = slug.replace(/[^a-zA-Z0-9_-]/g, '-').toLowerCase() || 'creation';
  const uploadedUrls = [];

  for (const file of fileArray) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `products/${safeSlug}/${Date.now()}-${safeName}`);
    const snap = await uploadBytes(storageRef, file, { contentType: file.type });
    const url = await getDownloadURL(snap.ref);
    uploadedUrls.push(url);
  }

  return uploadedUrls;
}

export async function fetchAdminProducts() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'products'));
      if (!snap.empty) {
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }
    } catch {
      // Fall back to catalog baseline if collection hasn't been seeded yet
    }
  }
  return [...PRODUCTS];
}

export async function createAdminProduct(productPayload, idToken = '') {
  const slug =
    productPayload.slug ||
    productPayload.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  const payload = {
    ...productPayload,
    slug,
    priceINR: Number(productPayload.priceINR || 0),
    originalPriceINR: productPayload.originalPriceINR
      ? Number(productPayload.originalPriceINR)
      : null,
    stockCount: Number(productPayload.stockCount ?? 0),
    inStock: Number(productPayload.stockCount ?? 0) > 0,
    rating: Number(productPayload.rating ?? 5.0),
    reviewCount: Number(productPayload.reviewCount ?? 0),
    createdAtISO: new Date().toISOString(),
  };

  if (ADMIN_API_URL && idToken) {
    try {
      return await callAdminApi('/api/admin/products', 'POST', idToken, payload);
    } catch (err) {
      throw err;
    }
  }

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, 'products'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id: docRef.id, ...payload };
  }

  return { id: `vst-${Date.now().toString(36)}`, ...payload };
}

export async function updateAdminProduct(productId, updates, idToken = '') {
  const normalized = {
    ...updates,
    ...(updates.priceINR !== undefined ? { priceINR: Number(updates.priceINR) } : {}),
    ...(updates.originalPriceINR !== undefined
      ? { originalPriceINR: updates.originalPriceINR ? Number(updates.originalPriceINR) : null }
      : {}),
    ...(updates.stockCount !== undefined
      ? { stockCount: Number(updates.stockCount), inStock: Number(updates.stockCount) > 0 }
      : {}),
    updatedAtISO: new Date().toISOString(),
  };

  if (ADMIN_API_URL && idToken) {
    await callAdminApi(`/api/admin/products/${encodeURIComponent(productId)}`, 'PATCH', idToken, normalized);
    return { id: productId, ...normalized };
  }

  if (isFirebaseConfigured && db) {
    await setDoc(
      doc(db, 'products', productId),
      { ...normalized, updatedAt: serverTimestamp() },
      { merge: true }
    );
  }

  return { id: productId, ...normalized };
}

export async function deleteAdminProduct(productId, idToken = '') {
  if (ADMIN_API_URL && idToken) {
    await callAdminApi(`/api/admin/products/${encodeURIComponent(productId)}`, 'DELETE', idToken);
    return;
  }

  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'products', productId));
  }
}

export async function fetchAdminOrders() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'orders'));
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => new Date(b.createdAtISO || 0) - new Date(a.createdAtISO || 0));
      return list;
    } catch {
      // Fallback
    }
  }
  try {
    return JSON.parse(localStorage.getItem('vastraa_orders_v1') || '[]');
  } catch {
    return [];
  }
}

export async function updateAdminOrderStatus(order, status, idToken = '') {
  if (!order?.id) throw new Error('Order ID is required.');

  if (ADMIN_API_URL && idToken) {
    return await callAdminApi(
      `/api/admin/orders/${encodeURIComponent(order.id)}/status`,
      'POST',
      idToken,
      { status }
    );
  }

  const updatedAtISO = new Date().toISOString();
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'orders', order.id), { status, updatedAtISO });
  }
  return { ...order, status, updatedAtISO };
}

export async function processAdminRefund(order, { refundAmountINR, reason }, idToken = '') {
  if (!order?.id) throw new Error('Order ID is required.');

  if (ADMIN_API_URL && idToken) {
    return await callAdminApi(
      `/api/admin/orders/${encodeURIComponent(order.id)}/refund`,
      'POST',
      idToken,
      { refundAmountINR, reason }
    );
  }

  const refundReference = `RFD-${Date.now().toString(36).toUpperCase()}`;
  const refundedAtISO = new Date().toISOString();
  const patch = {
    status: 'Cancelled',
    paymentStatus: 'Refunded',
    refundAmountINR: Number(refundAmountINR ?? order.summary?.totalINR ?? 0),
    refundReference,
    refundReason: reason || 'Admin-authorized cancellation & refund',
    refundedAtISO,
  };

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'orders', order.id), patch);
  }

  return { ...order, ...patch };
}

export async function fetchAdminCustomers() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'users'));
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch {
      // Fallback
    }
  }
  return [];
}

export async function fetchAdminCoupons() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'coupons'));
      if (!snap.empty) return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch {
      // Fallback
    }
  }
  return DEFAULT_COUPONS;
}

export async function saveAdminCoupon(coupon) {
  const payload = {
    code: coupon.code.trim().toUpperCase(),
    discountPercent: Number(coupon.discountPercent),
    minOrderINR: Number(coupon.minOrderINR || 0),
    description: (coupon.description || '').trim(),
    active: Boolean(coupon.active),
  };

  if (isFirebaseConfigured && db) {
    if (coupon.id && !coupon.id.startsWith('cpn-')) {
      await setDoc(doc(db, 'coupons', coupon.id), payload, { merge: true });
      return { id: coupon.id, ...payload };
    }
    const created = await addDoc(collection(db, 'coupons'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id: created.id, ...payload };
  }
  return { id: coupon.id || `cpn-${Date.now().toString(36)}`, ...payload };
}

export async function deleteAdminCoupon(id) {
  if (isFirebaseConfigured && db && !id.startsWith('cpn-')) {
    await deleteDoc(doc(db, 'coupons', id));
  }
}

export async function fetchAdminReviews() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'reviews'));
      if (!snap.empty) return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch {
      // Fallback
    }
  }
  return DEFAULT_REVIEWS;
}

export async function updateAdminReviewStatus(id, status) {
  if (isFirebaseConfigured && db && !id.startsWith('rev-')) {
    await updateDoc(doc(db, 'reviews', id), { status });
  }
}

export async function deleteAdminReview(id) {
  if (isFirebaseConfigured && db && !id.startsWith('rev-')) {
    await deleteDoc(doc(db, 'reviews', id));
  }
}

export async function fetchAdminBanners() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'banners'));
      if (!snap.empty) return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch {
      // Fallback
    }
  }
  return DEFAULT_BANNERS;
}

export async function saveAdminBanner(banner) {
  const payload = {
    title: banner.title.trim(),
    subtitle: (banner.subtitle || '').trim(),
    ctaLabel: (banner.ctaLabel || 'Explore').trim(),
    targetRoute: (banner.targetRoute || '/collections').trim(),
    image: banner.image || '/images/hero-editorial.jpg',
    placement: banner.placement || 'Campaign',
    active: Boolean(banner.active),
  };

  if (isFirebaseConfigured && db) {
    if (banner.id && !banner.id.startsWith('bnr-')) {
      await setDoc(doc(db, 'banners', banner.id), payload, { merge: true });
      return { id: banner.id, ...payload };
    }
    const created = await addDoc(collection(db, 'banners'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id: created.id, ...payload };
  }
  return { id: banner.id || `bnr-${Date.now().toString(36)}`, ...payload };
}

export async function deleteAdminBanner(id) {
  if (isFirebaseConfigured && db && !id.startsWith('bnr-')) {
    await deleteDoc(doc(db, 'banners', id));
  }
}

export async function fetchAdminSettings() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'admin', 'settings'));
      if (snap.exists()) return { ...DEFAULT_SETTINGS, ...snap.data() };
    } catch {
      // Fallback
    }
  }
  return DEFAULT_SETTINGS;
}

export async function saveAdminSettings(settings) {
  if (isFirebaseConfigured && db) {
    await setDoc(
      doc(db, 'admin', 'settings'),
      { ...settings, updatedAt: serverTimestamp() },
      { merge: true }
    );
  }
  return settings;
}
