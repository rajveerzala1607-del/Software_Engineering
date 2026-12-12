import { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { PRODUCTS } from '../data/catalog';
import { useAuth } from './AuthContext';
import {
  fetchUserProfileDoc,
  syncUserCartToFirestore,
} from '../services/userService';
import { formatPrice } from '../utils/currency';

const CartContext = createContext(null);

const STORAGE_KEY = 'vastraa_bag_v1';

const DEFAULT_PROMO_CODES = {
  VASTRAA10: {
    code: 'VASTRAA10',
    discountPercent: 10,
    minOrderINR: 0,
    label: '10% Welcome Atelier Privilege',
    active: true,
  },
  VASTRAA15: {
    code: 'VASTRAA15',
    discountPercent: 15,
    minOrderINR: 15000,
    label: '15% Heritage Salon Privilege',
    active: true,
  },
  ATELIER15: {
    code: 'ATELIER15',
    discountPercent: 15,
    minOrderINR: 20000,
    label: '15% Couture Circle Privilege',
    active: true,
  },
  COUTURE20: {
    code: 'COUTURE20',
    discountPercent: 20,
    minOrderINR: 50000,
    label: '20% Bridal & Couture Privilege',
    active: true,
  },
};

function resolveItemOptions(item) {
  const catalogMatch = PRODUCTS.find((p) => p.id === item.id || p.slug === item.slug);
  const availableSizes =
    item.availableSizes?.length > 0
      ? item.availableSizes
      : catalogMatch?.sizes?.length > 0
      ? catalogMatch.sizes
      : [item.size || 'Free Size'];
  const availableColors =
    item.availableColors?.length > 0
      ? item.availableColors
      : catalogMatch?.colors?.length > 0
      ? catalogMatch.colors
      : [{ name: item.color || 'Signature', hex: '#111111' }];

  return { availableSizes, availableColors };
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const hydratedUidRef = useRef(null);

  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return parsed.map((item) => ({
        ...item,
        ...resolveItemOptions(item),
      }));
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [promoCode, setPromoCode] = useState(null);
  const [giftNote, setGiftNote] = useState('');
  const [couponCatalog, setCouponCatalog] = useState(DEFAULT_PROMO_CODES);

  // Sync active coupons from Firestore when configured
  useEffect(() => {
    let active = true;
    async function loadCoupons() {
      if (!isFirebaseConfigured || !db) return;
      try {
        const snap = await getDocs(collection(db, 'coupons'));
        if (!active || snap.empty) return;
        const merged = { ...DEFAULT_PROMO_CODES };
        snap.docs.forEach((d) => {
          const data = d.data();
          const code = (data.code || '').trim().toUpperCase();
          if (!code) return;
          merged[code] = {
            code,
            discountPercent: Number(data.discountPercent || 0),
            minOrderINR: Number(data.minOrderINR || 0),
            label: data.description || `${data.discountPercent}% Privilege`,
            active: data.active !== false,
          };
        });
        setCouponCatalog(merged);
      } catch {
        // Retain default coupon catalog
      }
    }
    loadCoupons();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
    if (user?.uid && hydratedUidRef.current === user.uid) {
      syncUserCartToFirestore(user.uid, items);
    }
  }, [items, user?.uid]);

  useEffect(() => {
    let active = true;
    async function hydrateCart() {
      if (!user?.uid) {
        hydratedUidRef.current = null;
        return;
      }
      const docData = await fetchUserProfileDoc(user.uid);
      if (!active) return;
      hydratedUidRef.current = user.uid;
      if (Array.isArray(docData?.cartItems) && docData.cartItems.length > 0) {
        setItems((prev) => {
          const map = new Map();
          docData.cartItems.forEach((it) => map.set(it.key, { ...it, ...resolveItemOptions(it) }));
          prev.forEach((it) => {
            if (!map.has(it.key)) map.set(it.key, it);
          });
          return Array.from(map.values());
        });
      } else {
        setItems((prev) => {
          if (prev.length > 0) syncUserCartToFirestore(user.uid, prev);
          return prev;
        });
      }
    }
    hydrateCart();
    return () => {
      active = false;
    };
  }, [user?.uid]);

  const addItem = (product, { size = null, color = null, quantity = 1 } = {}) => {
    const selectedSize = size || product.sizes?.[0] || 'Free Size';
    const selectedColor = color || product.colors?.[0]?.name || 'Signature';
    const key = `${product.id}__${selectedSize}__${selectedColor}`;

    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(item.quantity + quantity, 10) }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          id: product.id,
          slug: product.slug,
          name: product.name,
          subtitle: product.subtitle,
          category: product.category,
          department: product.department,
          priceINR: product.priceINR,
          originalPriceINR: product.originalPriceINR,
          image: product.images?.[0],
          size: selectedSize,
          color: selectedColor,
          availableSizes: product.sizes?.length > 0 ? product.sizes : [selectedSize],
          availableColors:
            product.colors?.length > 0
              ? product.colors
              : [{ name: selectedColor, hex: '#111111' }],
          leadTime: product.leadTime,
          quantity,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const updateQuantity = (key, quantity) => {
    if (quantity <= 0) {
      removeItem(key);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: Math.min(quantity, 10) } : item
      )
    );
  };

  const updateItemVariant = (oldKey, { size, color }) => {
    setItems((prev) => {
      const current = prev.find((item) => item.key === oldKey);
      if (!current) return prev;
      const nextSize = size || current.size;
      const nextColor = color || current.color;
      const nextKey = `${current.id}__${nextSize}__${nextColor}`;
      if (nextKey === oldKey) return prev;

      const collision = prev.find((item) => item.key === nextKey);
      if (collision) {
        return prev
          .filter((item) => item.key !== oldKey)
          .map((item) =>
            item.key === nextKey
              ? { ...item, quantity: Math.min(item.quantity + current.quantity, 10) }
              : item
          );
      }

      return prev.map((item) =>
        item.key === oldKey
          ? { ...item, key: nextKey, size: nextSize, color: nextColor }
          : item
      );
    });
  };

  const clearCart = () => {
    setItems([]);
    setPromoCode(null);
    setGiftNote('');
  };

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotalINR = items.reduce((sum, item) => sum + item.priceINR * item.quantity, 0);
    const eligiblePromo =
      promoCode && promoCode.active !== false && subtotalINR >= (promoCode.minOrderINR || 0)
        ? promoCode
        : null;
    const discountINR = eligiblePromo
      ? Math.round((subtotalINR * eligiblePromo.discountPercent) / 100)
      : 0;
    const afterDiscount = Math.max(0, subtotalINR - discountINR);
    const shippingINR = subtotalINR === 0 || afterDiscount >= 25000 ? 0 : 1200;
    const totalINR = afterDiscount + shippingINR;

    return {
      itemCount,
      subtotalINR,
      discountINR,
      shippingINR,
      totalINR,
      freeShippingThresholdINR: 25000,
    };
  }, [items, promoCode]);

  const applyPromoCode = (rawCode) => {
    const normalized = (rawCode || '').trim().toUpperCase();
    const matched = couponCatalog[normalized];
    if (!matched || matched.active === false) {
      return { ok: false, message: 'Privilege code is invalid or expired.' };
    }
    if (summary.subtotalINR < (matched.minOrderINR || 0)) {
      return {
        ok: false,
        message: `${matched.code} requires a minimum bag total of ${formatPrice(matched.minOrderINR)}.`,
      };
    }
    setPromoCode(matched);
    return { ok: true, message: `${matched.label} (${matched.code}) applied.` };
  };

  const removePromoCode = () => setPromoCode(null);

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addItem,
        removeItem,
        updateQuantity,
        updateItemVariant,
        clearCart,
        promoCode,
        availablePromoCodes: Object.values(couponCatalog).filter((c) => c.active !== false),
        applyPromoCode,
        removePromoCode,
        giftNote,
        setGiftNote,
        summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
