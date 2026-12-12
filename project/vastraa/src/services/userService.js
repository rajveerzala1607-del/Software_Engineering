import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';

const LOCAL_ADDR_KEY = 'vastraa_addresses_v1';

function getLocalAddresses(uid) {
  try {
    const raw = JSON.parse(localStorage.getItem(`${LOCAL_ADDR_KEY}_${uid}`) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function setLocalAddresses(uid, list) {
  try {
    localStorage.setItem(`${LOCAL_ADDR_KEY}_${uid}`, JSON.stringify(list));
  } catch {
    // Ignore storage limits
  }
}

export async function fetchUserProfileDoc(uid) {
  if (!uid || !isFirebaseConfigured || !db) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? snap.data() : null;
  } catch {
    return null;
  }
}

export async function updateUserProfileDoc(uid, profileUpdates) {
  if (!uid) throw new Error('User session required.');

  // Strictly whitelist patron profile fields; never allow role/admin fields
  const sanitized = {
    displayName: (profileUpdates.displayName || '').trim(),
    phone: (profileUpdates.phone || '').trim(),
    city: (profileUpdates.city || '').trim(),
    styleNotes: (profileUpdates.styleNotes || '').trim(),
    updatedAt: serverTimestamp(),
  };

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'users', uid), sanitized, { merge: true });
  }

  return sanitized;
}

export async function syncUserWishlistToFirestore(uid, wishlistIds) {
  if (!uid || !isFirebaseConfigured || !db) return;
  try {
    await setDoc(
      doc(db, 'users', uid),
      { wishlistIds: Array.isArray(wishlistIds) ? wishlistIds : [], updatedAt: serverTimestamp() },
      { merge: true }
    );
  } catch {
    // Non-blocking sync
  }
}

export async function syncUserCartToFirestore(uid, cartItems) {
  if (!uid || !isFirebaseConfigured || !db) return;
  try {
    await setDoc(
      doc(db, 'users', uid),
      { cartItems: Array.isArray(cartItems) ? cartItems : [], updatedAt: serverTimestamp() },
      { merge: true }
    );
  } catch {
    // Non-blocking sync
  }
}

export async function fetchSavedAddresses(uid) {
  if (!uid) return [];

  if (isFirebaseConfigured && db) {
    try {
      const colRef = collection(db, 'users', uid, 'addresses');
      const snap = await getDocs(colRef);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => Number(Boolean(b.isDefault)) - Number(Boolean(a.isDefault)));
      return list;
    } catch (err) {
      console.warn('[VASTRAA Addresses] Falling back:', err.message);
    }
  }

  return getLocalAddresses(uid);
}

export async function saveUserAddress(uid, addressData, existingId = null) {
  if (!uid) throw new Error('Please sign in to save delivery addresses.');

  const payload = {
    label: (addressData.label || addressData.addressType || 'Home').trim(),
    addressType: (addressData.addressType || addressData.label || 'Home').trim(),
    fullName: (addressData.fullName || '').trim(),
    phone: (addressData.phone || '').trim(),
    houseNo: (addressData.houseNo || '').trim(),
    street: (addressData.street || '').trim(),
    landmark: (addressData.landmark || '').trim(),
    addressLine1: (
      addressData.addressLine1 ||
      [addressData.houseNo, addressData.street].filter(Boolean).join(', ')
    ).trim(),
    addressLine2: (addressData.addressLine2 || addressData.landmark || '').trim(),
    city: (addressData.city || '').trim(),
    state: (addressData.state || '').trim(),
    postalCode: (addressData.postalCode || '').trim(),
    country: (addressData.country || 'India').trim(),
    isDefault: Boolean(addressData.isDefault),
    updatedAtISO: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    const colRef = collection(db, 'users', uid, 'addresses');

    if (payload.isDefault) {
      const existingSnap = await getDocs(colRef);
      const batch = writeBatch(db);
      existingSnap.forEach((docSnap) => {
        if (docSnap.id !== existingId && docSnap.data()?.isDefault) {
          batch.update(docSnap.ref, { isDefault: false });
        }
      });
      await batch.commit();
    }

    if (existingId) {
      const docRef = doc(db, 'users', uid, 'addresses', existingId);
      await updateDoc(docRef, { ...payload, updatedAt: serverTimestamp() });
      return { id: existingId, ...payload };
    }

    const created = await addDoc(colRef, {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id: created.id, ...payload };
  }

  // Local fallback if Firebase env isn't active
  const current = getLocalAddresses(uid);
  const cleared = payload.isDefault
    ? current.map((a) => ({ ...a, isDefault: false }))
    : current;

  let nextList;
  let savedItem;
  if (existingId) {
    savedItem = { id: existingId, ...payload };
    nextList = cleared.map((a) => (a.id === existingId ? savedItem : a));
  } else {
    savedItem = { id: `addr-${Date.now().toString(36)}`, ...payload };
    nextList = [savedItem, ...cleared];
  }
  setLocalAddresses(uid, nextList);
  return savedItem;
}

export async function deleteUserAddress(uid, addressId) {
  if (!uid || !addressId) return;

  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'users', uid, 'addresses', addressId));
    return;
  }

  const next = getLocalAddresses(uid).filter((a) => a.id !== addressId);
  setLocalAddresses(uid, next);
}

export async function setDefaultUserAddress(uid, addressId) {
  if (!uid || !addressId) return;

  if (isFirebaseConfigured && db) {
    const colRef = collection(db, 'users', uid, 'addresses');
    const snap = await getDocs(colRef);
    const batch = writeBatch(db);
    snap.forEach((docSnap) => {
      batch.update(docSnap.ref, { isDefault: docSnap.id === addressId });
    });
    await batch.commit();
    return;
  }

  const next = getLocalAddresses(uid).map((a) => ({
    ...a,
    isDefault: a.id === addressId,
  }));
  setLocalAddresses(uid, next);
}
