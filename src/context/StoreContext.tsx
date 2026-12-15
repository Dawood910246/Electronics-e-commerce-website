"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { CartItem } from "@/types/store";
import { getEffectivePrice, getProductById } from "@/data/products";

const CART_STORAGE_KEY = "voltlab_cart_v1";
const WISHLIST_STORAGE_KEY = "voltlab_wishlist_v1";
const THEME_STORAGE_KEY = "voltlab_theme_v1";
const STORE_SYNC_EVENT = "voltlab-store-sync";

type ThemeMode = "light" | "dark";

interface StoreSnapshot {
  cart: CartItem[];
  wishlist: string[];
  theme: ThemeMode;
}

const DEFAULT_SNAPSHOT: StoreSnapshot = {
  cart: [],
  wishlist: [],
  theme: "light",
};

let cachedRawKey = "";
let cachedSnapshot: StoreSnapshot = DEFAULT_SNAPSHOT;

function readStorageSnapshot(): StoreSnapshot {
  if (typeof window === "undefined") {
    return DEFAULT_SNAPSHOT;
  }

  try {
    const rawCart = window.localStorage.getItem(CART_STORAGE_KEY) ?? "[]";
    const rawWishlist = window.localStorage.getItem(WISHLIST_STORAGE_KEY) ?? "[]";
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    const resolvedTheme: ThemeMode =
      savedTheme === "dark" || savedTheme === "light"
        ? savedTheme
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";

    const nextKey = `${rawCart}|${rawWishlist}|${resolvedTheme}`;
    if (nextKey === cachedRawKey) {
      return cachedSnapshot;
    }

    const parsedCart = JSON.parse(rawCart);
    const parsedWishlist = JSON.parse(rawWishlist);

    cachedRawKey = nextKey;
    cachedSnapshot = {
      cart: Array.isArray(parsedCart) ? parsedCart : [],
      wishlist: Array.isArray(parsedWishlist) ? parsedWishlist : [],
      theme: resolvedTheme,
    };
    return cachedSnapshot;
  } catch {
    return DEFAULT_SNAPSHOT;
  }
}

function getServerSnapshot(): StoreSnapshot {
  return DEFAULT_SNAPSHOT;
}

function subscribeToStore(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(STORE_SYNC_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(STORE_SYNC_EVENT, handler);
  };
}

function subscribeHydration(): () => void {
  return () => {};
}

function emitStoreChange() {
  window.dispatchEvent(new Event(STORE_SYNC_EVENT));
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  theme: ThemeMode;
  isHydrated: boolean;
  isCartOpen: boolean;
  liveAnnouncement: string;
  cartCount: number;
  cartSubtotal: number;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (productId: string, variantId: string, quantity?: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  toggleTheme: () => void;
  announce: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  // useSyncExternalStore keeps SSR and initial hydration identical without setState inside useEffect.
  const snapshot = useSyncExternalStore(
    subscribeToStore,
    readStorageSnapshot,
    getServerSnapshot
  );
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  // Sync the resolved theme class onto <html> as an external DOM side effect.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", snapshot.theme === "dark");
  }, [snapshot.theme]);

  const announce = useCallback((message: string) => {
    setLiveAnnouncement("");
    requestAnimationFrame(() => {
      setLiveAnnouncement(message);
    });
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const writeCart = useCallback((nextCart: CartItem[]) => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextCart));
      emitStoreChange();
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, []);

  const addToCart = useCallback(
    (productId: string, variantId: string, quantity = 1) => {
      const current = readStorageSnapshot().cart;
      const existingIndex = current.findIndex(
        (item) => item.productId === productId && item.variantId === variantId
      );
      const next =
        existingIndex > -1
          ? current.map((item, idx) =>
              idx === existingIndex
                ? { ...item, quantity: Math.min(item.quantity + quantity, 10) }
                : item
            )
          : [...current, { productId, variantId, quantity: Math.min(quantity, 10) }];

      writeCart(next);
      const product = getProductById(productId);
      if (product) {
        announce(`Added ${product.name} to your bag.`);
      }
      setIsCartOpen(true);
    },
    [announce, writeCart]
  );

  const removeFromCart = useCallback(
    (productId: string, variantId: string) => {
      const current = readStorageSnapshot().cart;
      const next = current.filter(
        (item) => !(item.productId === productId && item.variantId === variantId)
      );
      writeCart(next);
      const product = getProductById(productId);
      if (product) {
        announce(`Removed ${product.name} from your bag.`);
      }
    },
    [announce, writeCart]
  );

  const updateQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      const current = readStorageSnapshot().cart;
      const next =
        quantity <= 0
          ? current.filter(
              (item) =>
                !(item.productId === productId && item.variantId === variantId)
            )
          : current.map((item) =>
              item.productId === productId && item.variantId === variantId
                ? { ...item, quantity: Math.min(quantity, 10) }
                : item
            );
      writeCart(next);
    },
    [writeCart]
  );

  const clearCart = useCallback(() => {
    writeCart([]);
    announce("Cleared shopping bag.");
  }, [announce, writeCart]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const current = readStorageSnapshot().wishlist;
      const exists = current.includes(productId);
      const next = exists
        ? current.filter((id) => id !== productId)
        : [...current, productId];
      try {
        window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
        emitStoreChange();
      } catch {
        // Ignore storage write errors
      }
      const product = getProductById(productId);
      if (product) {
        announce(
          exists
            ? `Removed ${product.name} from saved items.`
            : `Saved ${product.name} to wishlist.`
        );
      }
    },
    [announce]
  );

  const isWishlisted = useCallback(
    (productId: string) => snapshot.wishlist.includes(productId),
    [snapshot.wishlist]
  );

  const toggleTheme = useCallback(() => {
    const currentTheme = readStorageSnapshot().theme;
    const next: ThemeMode = currentTheme === "light" ? "dark" : "light";
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      emitStoreChange();
    } catch {
      // Ignore storage write errors
    }
    announce(`Switched to ${next} mode.`);
  }, [announce]);

  const cartCount = useMemo(
    () => snapshot.cart.reduce((sum, item) => sum + item.quantity, 0),
    [snapshot.cart]
  );

  const cartSubtotal = useMemo(
    () =>
      snapshot.cart.reduce((sum, item) => {
        const product = getProductById(item.productId);
        if (!product) return sum;
        return sum + getEffectivePrice(product, item.variantId) * item.quantity;
      }, 0),
    [snapshot.cart]
  );

  const value: StoreContextValue = {
    cart: snapshot.cart,
    wishlist: snapshot.wishlist,
    theme: snapshot.theme,
    isHydrated,
    isCartOpen,
    liveAnnouncement,
    cartCount,
    cartSubtotal,
    openCart,
    closeCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    toggleWishlist,
    isWishlisted,
    toggleTheme,
    announce,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      {/* Centralized polite live region for cart, wishlist, and filter status announcements */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside a StoreProvider");
  }
  return ctx;
}
