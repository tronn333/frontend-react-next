import * as React from "react";

// Client-side shopping cart persisted to localStorage.
// The backend has no cart endpoints, so the cart lives entirely in the
// browser and checkout turns each line into a POST /purchases call.

const CartContext = React.createContext(null);
const CART_KEY = "marketplace_cart";

function readCart() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCart(items) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    // ignore write failures (private browsing, storage quota, etc.)
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = React.useState([]);

  React.useEffect(() => {
    setItems(readCart());
  }, []);

  React.useEffect(() => {
    writeCart(items);
  }, [items]);

  // Keep the cart in sync across browser tabs.
  React.useEffect(() => {
    function onStorage(e) {
      if (e.key === CART_KEY) {
        setItems(readCart());
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addItem = React.useCallback((product, quantity = 1) => {
    const maxQty = Number(product?.stock);
    if (!Number.isFinite(maxQty) || maxQty <= 0) return;
    const qty = Math.max(1, Math.min(quantity, maxQty));

    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(i.quantity + qty, maxQty) }
            : i,
        );
      }
      return [...prev, { product, quantity: qty }];
    });
  }, []);

  const updateQuantity = React.useCallback((productId, quantity) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.product.id !== productId) return i;
          const maxQty = Number(i.product.stock);
          const next = Math.min(Math.max(1, quantity), Math.max(1, maxQty));
          return { ...i, quantity: next };
        })
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const removeItem = React.useCallback((productId) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const clearCart = React.useCallback(() => setItems([]), []);

  const totalItems = React.useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items],
  );

  const totalPrice = React.useMemo(
    () =>
      items.reduce(
        (sum, i) => sum + (Number(i.product.price) || 0) * i.quantity,
        0,
      ),
    [items],
  );

  const value = React.useMemo(
    () => ({
      items,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      totalItems,
      totalPrice,
    }),
    [items, addItem, updateQuantity, removeItem, clearCart, totalItems, totalPrice],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = React.useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}