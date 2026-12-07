"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";

type CartLine = { productId: string; quantity: number };
type CartContextValue = {
  items: CartLine[];
  itemCount: number;
  hydrated: boolean;
  storageWarning: string | null;
  isCartOpen: boolean;
  addItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "mpl-store-cart";

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;
  return typeof line.productId === "string" &&
    /^[a-z0-9-]{1,80}$/.test(line.productId) &&
    Number.isInteger(line.quantity) &&
    Number(line.quantity) > 0 &&
    Number(line.quantity) <= 99;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (!Array.isArray(parsed) || !parsed.every(isCartLine)) {
          throw new Error("Saved cart data has an unexpected format.");
        }
        setItems(parsed);
      }
    } catch (error) {
      console.error("Unable to restore the saved cart.", error);
      setStorageWarning("Your saved cart could not be restored. You can still add items during this visit.");
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Unable to save the cart.", error);
      setStorageWarning("Your cart is available for this visit but could not be saved.");
    }
  }, [items, hydrated]);

  const addItem = (productId: string) => {
    setItems((current) => {
      const match = current.find((item) => item.productId === productId);
      return match
        ? current.map((item) => item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { productId, quantity: 1 }];
    });
  };

  const setQuantity = (productId: string, quantity: number) => {
    setItems((current) => quantity < 1
      ? current.filter((item) => item.productId !== productId)
      : current.map((item) => item.productId === productId ? { ...item, quantity: Math.min(quantity, 99) } : item));
  };

  const removeItem = (productId: string) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
  };
  const clearCart = useCallback(() => setItems([]), []);

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  return (
    <CartContext.Provider value={{ items, itemCount, hydrated, storageWarning, isCartOpen, addItem, setQuantity, removeItem, clearCart, openCart, closeCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider.");
  return context;
}
