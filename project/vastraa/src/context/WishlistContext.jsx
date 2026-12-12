import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import {
  fetchUserProfileDoc,
  syncUserWishlistToFirestore,
} from '../services/userService';

const WishlistContext = createContext(null);
const STORAGE_KEY = 'vastraa_wishlist_v1';

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const hydratedUidRef = useRef(null);

  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
    if (user?.uid && hydratedUidRef.current === user.uid) {
      syncUserWishlistToFirestore(user.uid, wishlistIds);
    }
  }, [wishlistIds, user?.uid]);

  useEffect(() => {
    let active = true;
    async function hydrateWishlist() {
      if (!user?.uid) {
        hydratedUidRef.current = null;
        return;
      }
      const docData = await fetchUserProfileDoc(user.uid);
      if (!active) return;
      hydratedUidRef.current = user.uid;
      if (Array.isArray(docData?.wishlistIds) && docData.wishlistIds.length > 0) {
        setWishlistIds((prev) => Array.from(new Set([...docData.wishlistIds, ...prev])));
      } else {
        setWishlistIds((prev) => {
          if (prev.length > 0) syncUserWishlistToFirestore(user.uid, prev);
          return prev;
        });
      }
    }
    hydrateWishlist();
    return () => {
      active = false;
    };
  }, [user?.uid]);

  const isWishlisted = (productId) => wishlistIds.includes(productId);

  const toggleWishlist = (productId) => {
    let added = false;
    setWishlistIds((prev) => {
      if (prev.includes(productId)) {
        added = false;
        return prev.filter((id) => id !== productId);
      }
      added = true;
      return [...prev, productId];
    });
    return added;
  };

  const removeFromWishlist = (productId) => {
    setWishlistIds((prev) => prev.filter((id) => id !== productId));
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        wishlistCount: wishlistIds.length,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
