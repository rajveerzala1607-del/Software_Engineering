import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  verifyPasswordResetCode,
  confirmPasswordReset,
  applyActionCode,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  getIdTokenResult,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../config/firebase';

const ADMIN_API_URL = import.meta.env.VITE_ADMIN_API_URL || '';

function assertFirebaseReady() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error(
      'Firebase Authentication is not configured. Copy .env.example to .env and add your VITE_FIREBASE_* project credentials.'
    );
  }
}

export function mapFirebaseAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please verify your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Please choose at least 6 characters with letters and numbers.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many unsuccessful attempts. Please wait a few minutes or reset your password.';
    case 'auth/user-disabled':
      return 'This account has been suspended. Please contact VASTRAA Concierge.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in window was closed before completing authentication.';
    case 'auth/popup-blocked':
      return 'Pop-up was blocked by your browser. Please allow pop-ups for VASTRAA and retry.';
    case 'auth/expired-action-code':
      return 'This reset or verification link has expired. Please request a fresh link.';
    case 'auth/invalid-action-code':
      return 'This link is invalid or has already been used.';
    case 'auth/requires-recent-login':
      return 'For your security, please verify your current password or re-authenticate before making this change.';
    case 'auth/network-request-failed':
      return 'Network error while reaching authentication servers. Please check your connection.';
    default:
      return error?.message || 'Authentication error occurred. Please try again.';
  }
}

async function buildUserSession(fbUser, forceTokenRefresh = false) {
  if (!fbUser) return null;

  let claims = {};
  let idToken = '';
  try {
    const tokenResult = await getIdTokenResult(fbUser, forceTokenRefresh);
    claims = tokenResult.claims || {};
    idToken = tokenResult.token || '';
  } catch {
    claims = {};
  }

  let extraProfile = {};
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'users', fbUser.uid));
      if (snap.exists()) extraProfile = snap.data();
    } catch {
      // Ignore if Firestore profile hasn't been created yet or rules restrict
    }
  }

  // Admin role is strictly derived from server-signed Firebase Custom Claims, never client input
  const isAdmin = claims.admin === true || claims.role === 'admin';

  return {
    uid: fbUser.uid,
    email: fbUser.email,
    displayName: fbUser.displayName || extraProfile.displayName || 'Atelier Patron',
    phone: fbUser.phoneNumber || extraProfile.phone || '',
    city: extraProfile.city || '',
    styleNotes: extraProfile.styleNotes || '',
    photoURL: fbUser.photoURL || '',
    emailVerified: fbUser.emailVerified,
    tier: extraProfile.tier || 'Private Circle',
    isAdmin,
    idToken,
    providerId: fbUser.providerData?.[0]?.providerId || 'password',
  };
}

export function subscribeToAuth(callback) {
  if (!isFirebaseConfigured || !auth) {
    callback(null);
    return () => {};
  }

  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      callback(null);
      return;
    }
    const session = await buildUserSession(fbUser, false);
    callback(session);
  });
}

export async function signInWithEmail({ email, password, rememberMe = true }) {
  assertFirebaseReady();
  try {
    await setPersistence(
      auth,
      rememberMe ? browserLocalPersistence : browserSessionPersistence
    );
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return await buildUserSession(cred.user, true);
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function signInWithGoogle({ rememberMe = true } = {}) {
  assertFirebaseReady();
  try {
    await setPersistence(
      auth,
      rememberMe ? browserLocalPersistence : browserSessionPersistence
    );
    const cred = await signInWithPopup(auth, googleProvider);

    if (db) {
      try {
        const userRef = doc(db, 'users', cred.user.uid);
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          // Never write role/admin fields from client
          await setDoc(userRef, {
            displayName: cred.user.displayName || 'Atelier Patron',
            email: cred.user.email,
            phone: cred.user.phoneNumber || '',
            tier: 'Private Circle',
            createdAt: serverTimestamp(),
          });
        }
      } catch {
        // Non-blocking profile sync
      }
    }

    return await buildUserSession(cred.user, true);
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function registerUser({ fullName, email, phone, password }) {
  assertFirebaseReady();
  try {
    await setPersistence(auth, browserLocalPersistence);
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: fullName.trim() });

    try {
      await sendEmailVerification(cred.user, {
        url: `${window.location.origin}/login`,
      });
    } catch {
      // Verification email dispatch is best-effort
    }

    if (db) {
      try {
        // Client strictly writes only patron profile fields — never role/admin claims
        await setDoc(doc(db, 'users', cred.user.uid), {
          displayName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          tier: 'Private Circle',
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking profile write
      }
    }

    return await buildUserSession(cred.user, true);
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function resendVerificationEmail() {
  assertFirebaseReady();
  if (!auth.currentUser) {
    throw new Error('Please sign in first to resend your verification email.');
  }
  try {
    await sendEmailVerification(auth.currentUser, {
      url: `${window.location.origin}/account`,
    });
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function reloadCurrentUser() {
  assertFirebaseReady();
  if (!auth.currentUser) return null;
  await auth.currentUser.reload();
  return await buildUserSession(auth.currentUser, true);
}

export async function sendPasswordReset(email) {
  assertFirebaseReady();
  try {
    await sendPasswordResetEmail(auth, email.trim(), {
      url: `${window.location.origin}/login`,
    });
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function verifyResetCode(oobCode) {
  assertFirebaseReady();
  try {
    return await verifyPasswordResetCode(auth, oobCode);
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function confirmPasswordResetCode(oobCode, newPassword) {
  assertFirebaseReady();
  try {
    await confirmPasswordReset(auth, oobCode, newPassword);
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function applyEmailVerificationCode(oobCode) {
  assertFirebaseReady();
  try {
    await applyActionCode(auth, oobCode);
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function verifyAdminOnServer(idToken) {
  if (!ADMIN_API_URL || !idToken) {
    return { verifiedByServer: false, skipped: true };
  }

  const res = await fetch(`${ADMIN_API_URL}/api/admin/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Server denied administrator permissions.');
  }

  return await res.json();
}

export async function signInAdmin({ email, password }) {
  assertFirebaseReady();
  try {
    await setPersistence(auth, browserSessionPersistence);
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const session = await buildUserSession(cred.user, true);

    if (!session?.isAdmin) {
      await firebaseSignOut(auth);
      throw new Error(
        'Access denied. This account does not carry server-verified administrator claims.'
      );
    }

    if (ADMIN_API_URL) {
      await verifyAdminOnServer(session.idToken);
    }

    return session;
  } catch (err) {
    if (err?.code) {
      throw new Error(mapFirebaseAuthError(err));
    }
    throw err;
  }
}

export async function updateUserProfile({ displayName, phone, city, styleNotes }) {
  assertFirebaseReady();
  if (!auth.currentUser) {
    throw new Error('Please sign in to update your profile.');
  }
  try {
    const cleanName = (displayName || '').trim();
    if (cleanName && auth.currentUser.displayName !== cleanName) {
      await updateProfile(auth.currentUser, { displayName: cleanName });
    }
    if (db) {
      // Strictly whitelist non-privileged fields; never allow client role/admin assignment
      await setDoc(
        doc(db, 'users', auth.currentUser.uid),
        {
          displayName: cleanName || auth.currentUser.displayName || 'Atelier Patron',
          phone: (phone || '').trim(),
          city: (city || '').trim(),
          styleNotes: (styleNotes || '').trim(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
    return await buildUserSession(auth.currentUser, false);
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function changeUserPassword({ currentPassword, newPassword }) {
  assertFirebaseReady();
  if (!auth.currentUser || !auth.currentUser.email) {
    throw new Error('Please sign in first to change your password.');
  }
  const hasPasswordProvider = auth.currentUser.providerData?.some(
    (p) => p.providerId === 'password'
  );
  if (!hasPasswordProvider) {
    throw new Error(
      'Your account is linked with Google Sign-In. Manage your password directly through your Google Account.'
    );
  }
  try {
    const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
    await reauthenticateWithCredential(auth.currentUser, credential);
    await updatePassword(auth.currentUser, newPassword);
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function signOutUser() {
  if (isFirebaseConfigured && auth) {
    await firebaseSignOut(auth);
  }
}
