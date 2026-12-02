"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { TRANSLATIONS, type TranslationDictionary } from "@/i18n/translations";
import {
  fetchOrders,
  fetchProducts,
  getCurrentUser,
  logoutUser,
  onAuthChange,
} from "@/lib/dataService";
import { resetRealtime } from "@/lib/realtime";
import type {
  AuthUser,
  CartItem,
  Locale,
  Order,
  Product,
} from "@/types/menu";

export type ThemeMode = "light" | "dark";

export interface AccessibilitySettings {
  fontScale: 1 | 1.12 | 1.25;
  highContrast: boolean;
  dyslexicFont: boolean;
  reduceMotion: boolean;
  highlightLinks: boolean;
}

export interface CookieConsent {
  necessary: true;
  preferences: boolean;
  analytics: boolean;
  decided: boolean;
}

const DEFAULT_A11Y: AccessibilitySettings = {
  fontScale: 1,
  highContrast: false,
  dyslexicFont: false,
  reduceMotion: false,
  highlightLinks: false,
};

const DEFAULT_COOKIES: CookieConsent = {
  necessary: true,
  preferences: false,
  analytics: false,
  decided: false,
};

interface AppContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslationDictionary;
  theme: ThemeMode;
  toggleTheme: () => void;
  accessibility: AccessibilitySettings;
  updateAccessibility: (partial: Partial<AccessibilitySettings>) => void;
  resetAccessibility: () => void;
  a11yOpen: boolean;
  setA11yOpen: (open: boolean) => void;
  cookieConsent: CookieConsent;
  saveCookieConsent: (consent: Omit<CookieConsent, "necessary" | "decided">) => void;
  cookieModalOpen: boolean;
  setCookieModalOpen: (open: boolean) => void;
  products: Product[];
  loadingProducts: boolean;
  refreshProducts: () => Promise<void>;
  orders: Order[];
  refreshOrders: () => Promise<void>;
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  signOut: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (
    product: Product,
    options?: { quantity?: number; removedIngredients?: string[]; notes?: string }
  ) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  authOpen: boolean;
  setAuthOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function setSecureCookie(name: string, value: string, maxAgeDays = 180) {
  if (typeof document === "undefined") return;
  const maxAge = maxAgeDays * 24 * 60 * 60;
  const isHttps =
    typeof window !== "undefined" && window.location.protocol === "https:";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${
    isHttps ? "; Secure" : ""
  }`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("es");
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [accessibility, setAccessibility] =
    useState<AccessibilitySettings>(DEFAULT_A11Y);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [cookieConsent, setCookieConsent] =
    useState<CookieConsent>(DEFAULT_COOKIES);
  const [cookieModalOpen, setCookieModalOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const refreshProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const list = await fetchProducts();
      setProducts(list);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    try {
      const list = await fetchOrders();
      setOrders(list);
    } catch {
      // Se mantiene la lista anterior si no hay red
    }
  }, []);

  // Hydrate persisted client preferences & initial data
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const savedLocale = window.localStorage.getItem("pubrubio_locale") as Locale | null;
        if (savedLocale && ["es", "en", "pt"].includes(savedLocale)) {
          setLocaleState(savedLocale);
        }

        const savedTheme = window.localStorage.getItem("pubrubio_theme") as ThemeMode | null;
        if (savedTheme === "light" || savedTheme === "dark") {
          setThemeState(savedTheme);
        } else if (window.matchMedia("(prefers-color-scheme: light)").matches) {
          setThemeState("light");
        }

        const savedA11y = window.localStorage.getItem("pubrubio_a11y");
        if (savedA11y) {
          setAccessibility({ ...DEFAULT_A11Y, ...JSON.parse(savedA11y) });
        }

        const savedCookies = window.localStorage.getItem("pubrubio_cookies");
        if (savedCookies) {
          setCookieConsent({ ...DEFAULT_COOKIES, ...JSON.parse(savedCookies) });
        }

        const savedCart = window.localStorage.getItem("pubrubio_cart");
        if (savedCart) {
          setCart(JSON.parse(savedCart));
        }
      } catch {
        // ignore storage errors
      }
    });

    fetchProducts()
      .then((list) => {
        if (active) setProducts(list);
      })
      .catch(() => {
        if (active) setToastMessage(TRANSLATIONS.es.errors.NETWORK);
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });
    getCurrentUser().then((u) => {
      if (active) setUser(u);
    });
    const unsubscribeAuth = onAuthChange((u) => {
      if (active) setUser(u);
    });

    return () => {
      active = false;
      unsubscribeAuth();
    };
  }, []);

  // Pedidos: se cargan según el usuario (Hasura filtra por permisos)
  const userId = user?.id;
  useEffect(() => {
    let active = true;
    if (!userId) {
      Promise.resolve().then(() => {
        if (active) setOrders([]);
      });
      return () => {
        active = false;
      };
    }
    fetchOrders()
      .then((list) => {
        if (active) setOrders(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [userId]);

  // Apply theme, language, and accessibility attributes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.classList.toggle("dark", theme === "dark");
    root.style.fontSize = `${accessibility.fontScale * 100}%`;
    root.dataset.contrast = accessibility.highContrast ? "high" : "normal";
    root.dataset.dyslexic = accessibility.dyslexicFont ? "true" : "false";
    root.dataset.reduceMotion = accessibility.reduceMotion ? "true" : "false";
    root.dataset.highlightLinks = accessibility.highlightLinks ? "true" : "false";
  }, [locale, theme, accessibility]);

  // Persist cart
  useEffect(() => {
    try {
      window.localStorage.setItem("pubrubio_cart", JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      try {
        window.localStorage.setItem("pubrubio_locale", next);
      } catch {
        // ignore
      }
      if (cookieConsent.preferences) {
        setSecureCookie("pubrubio_locale", next);
      }
    },
    [cookieConsent.preferences]
  );

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem("pubrubio_theme", next);
      } catch {
        // ignore
      }
      if (cookieConsent.preferences) {
        setSecureCookie("pubrubio_theme", next);
      }
      return next;
    });
  }, [cookieConsent.preferences]);

  const updateAccessibility = useCallback(
    (partial: Partial<AccessibilitySettings>) => {
      setAccessibility((prev) => {
        const next = { ...prev, ...partial };
        try {
          window.localStorage.setItem("pubrubio_a11y", JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    []
  );

  const resetAccessibility = useCallback(() => {
    setAccessibility(DEFAULT_A11Y);
    try {
      window.localStorage.removeItem("pubrubio_a11y");
    } catch {
      // ignore
    }
  }, []);

  const saveCookieConsent = useCallback(
    (consent: Omit<CookieConsent, "necessary" | "decided">) => {
      const next: CookieConsent = {
        necessary: true,
        preferences: consent.preferences,
        analytics: consent.analytics,
        decided: true,
      };
      setCookieConsent(next);
      setCookieModalOpen(false);
      try {
        window.localStorage.setItem("pubrubio_cookies", JSON.stringify(next));
      } catch {
        // ignore
      }
      setSecureCookie(
        "pubrubio_consent",
        JSON.stringify({ p: next.preferences ? 1 : 0, a: next.analytics ? 1 : 0 })
      );
    },
    []
  );

  const addToCart = useCallback(
    (
      product: Product,
      options?: {
        quantity?: number;
        removedIngredients?: string[];
        notes?: string;
      }
    ) => {
      if (!product.inStock) return;
      const quantity = options?.quantity ?? 1;
      const removed = [...(options?.removedIngredients ?? [])].sort();
      const notes = (options?.notes ?? "").trim();
      const key = `${product.id}__${removed.join(",")}__${notes}`;

      setCart((prev) => {
        const existing = prev.find((i) => i.cartItemId === key);
        if (existing) {
          return prev.map((i) =>
            i.cartItemId === key ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [
          ...prev,
          {
            cartItemId: key,
            productId: product.id,
            productNumber: product.number,
            productName: product.name,
            unitPrice: product.price,
            quantity,
            removedIngredients: removed,
            notes,
          },
        ];
      });
    },
    []
  );

  const updateCartQuantity = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const signOut = useCallback(async () => {
    resetRealtime();
    await logoutUser();
    setUser(null);
    setOrders([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () =>
      Number(
        cart
          .reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
          .toFixed(2)
      ),
    [cart]
  );

  const t = TRANSLATIONS[locale];

  const value = useMemo<AppContextValue>(
    () => ({
      locale,
      setLocale,
      t,
      theme,
      toggleTheme,
      accessibility,
      updateAccessibility,
      resetAccessibility,
      a11yOpen,
      setA11yOpen,
      cookieConsent,
      saveCookieConsent,
      cookieModalOpen,
      setCookieModalOpen,
      products,
      loadingProducts,
      refreshProducts,
      orders,
      refreshOrders,
      user,
      setUser,
      signOut,
      cart,
      cartCount,
      cartTotal,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      cartOpen,
      setCartOpen,
      authOpen,
      setAuthOpen,
      toastMessage,
      showToast,
    }),
    [
      locale,
      setLocale,
      t,
      theme,
      toggleTheme,
      accessibility,
      updateAccessibility,
      resetAccessibility,
      a11yOpen,
      cookieConsent,
      saveCookieConsent,
      cookieModalOpen,
      products,
      loadingProducts,
      refreshProducts,
      orders,
      refreshOrders,
      user,
      signOut,
      cart,
      cartCount,
      cartTotal,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      cartOpen,
      authOpen,
      toastMessage,
      showToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
