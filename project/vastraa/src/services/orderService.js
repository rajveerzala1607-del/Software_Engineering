import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';

const ORDERS_STORAGE_KEY = 'vastraa_orders_v1';

export const ORDER_TIMELINE_STEPS = [
  'Atelier Confirmed',
  'Artisan Crafting',
  'Quality Inspection',
  'White-Glove Dispatched',
  'Delivered',
];

export const CANCELLABLE_STATUSES = ['Atelier Confirmed', 'Artisan Crafting', 'Order Placed'];

export function isOrderCancellable(order) {
  if (!order) return false;
  return CANCELLABLE_STATUSES.includes(order.status);
}

export async function createOrder(orderPayload) {
  const orderNumber = `VST-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const trackingNumber = `WG-${Math.floor(10000000 + Math.random() * 90000000)}`;
  const estimatedDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();

  const record = {
    ...orderPayload,
    orderNumber,
    trackingNumber,
    estimatedDeliveryISO: estimatedDate,
    status: 'Atelier Confirmed',
    createdAtISO: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    try {
      const docRef = await addDoc(collection(db, 'orders'), {
        ...record,
        createdAt: serverTimestamp(),
      });
      return { id: docRef.id, ...record };
    } catch (err) {
      console.warn('[VASTRAA Orders] Firestore write error:', err.message);
      throw new Error('Could not save order to Firestore. Please verify your session and rules.');
    }
  }

  const localRecord = { id: orderNumber, ...record };
  try {
    const existing = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([localRecord, ...existing]));
  } catch {
    // Ignore storage issues
  }
  return localRecord;
}

export async function fetchUserOrders(userId) {
  if (!userId) return [];

  if (isFirebaseConfigured && db) {
    try {
      // Query without composite index requirement; sort client-side by createdAtISO desc
      const q = query(collection(db, 'orders'), where('userId', '==', userId));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => new Date(b.createdAtISO || 0) - new Date(a.createdAtISO || 0));
      return list;
    } catch (err) {
      console.warn('[VASTRAA Orders] Firestore read fallback:', err.message);
    }
  }

  try {
    const all = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
    return all.filter((o) => o.userId === userId);
  } catch {
    return [];
  }
}

export async function fetchOrderById(orderId, userId = null) {
  if (!orderId) return null;

  if (isFirebaseConfigured && db) {
    try {
      const directSnap = await getDoc(doc(db, 'orders', orderId));
      if (directSnap.exists()) {
        const data = { id: directSnap.id, ...directSnap.data() };
        if (!userId || data.userId === userId) return data;
      }

      if (userId) {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', userId),
          where('orderNumber', '==', orderId)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          const d = snap.docs[0];
          return { id: d.id, ...d.data() };
        }
      }
    } catch {
      // Fall through to local lookup
    }
  }

  try {
    const all = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
    const localMatch = all.find(
      (o) => (o.id === orderId || o.orderNumber === orderId) && (!userId || o.userId === userId)
    );
    if (localMatch) return localMatch;
  } catch {
    // Ignore
  }
  return null;
}

export async function cancelUserOrder(order, userId, reason = 'Cancelled by client') {
  if (!order || !userId) throw new Error('Order and user session are required.');
  if (order.userId && order.userId !== userId) {
    throw new Error('Unauthorized: You may only cancel your own orders.');
  }
  if (!isOrderCancellable(order)) {
    throw new Error(`Orders with status "${order.status}" can no longer be cancelled online.`);
  }

  const cancelledAtISO = new Date().toISOString();

  if (isFirebaseConfigured && db && order.id) {
    const docRef = doc(db, 'orders', order.id);
    await updateDoc(docRef, {
      status: 'Cancelled',
      cancelledAtISO,
      cancellationReason: reason,
    });
  } else {
    try {
      const all = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
      const updated = all.map((o) =>
        o.id === order.id || o.orderNumber === order.orderNumber
          ? { ...o, status: 'Cancelled', cancelledAtISO, cancellationReason: reason }
          : o
      );
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
  }

  return {
    ...order,
    status: 'Cancelled',
    cancelledAtISO,
    cancellationReason: reason,
  };
}

export async function trackOrderByReference(orderRef, userId = null) {
  const ref = (orderRef || '').trim();
  if (!ref) return null;

  // 1. Direct authenticated Firestore or local cache lookup
  const localOrFirestore = await fetchOrderById(ref, userId);
  if (localOrFirestore) return localOrFirestore;

  // 2. Match by trackingNumber in local fallback
  try {
    const all = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
    const byTrack = all.find(
      (o) =>
        (o.trackingNumber || '').toUpperCase() === ref.toUpperCase() &&
        (!userId || o.userId === userId)
    );
    if (byTrack) return byTrack;
  } catch {
    // Ignore
  }

  // 3. Server-side public order tracking endpoint (by Order Number or Tracking Number)
  const apiUrl = (import.meta.env.VITE_ADMIN_API_URL || '').replace(/\/$/, '');
  if (apiUrl) {
    try {
      const res = await fetch(`${apiUrl}/api/orders/track/${encodeURIComponent(ref)}`);
      if (res.ok) {
        const data = await res.json();
        if (data?.order) return data.order;
      }
    } catch {
      // Server offline
    }
  }

  return null;
}
