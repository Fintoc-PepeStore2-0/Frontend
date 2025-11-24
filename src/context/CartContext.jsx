"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import apiClient, { getAuthToken } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const CartContext = createContext();

const hasAuthToken = () => Boolean(getAuthToken());

export const CartProvider = ({ children }) => {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState(null);

  const normalizeItems = useCallback(
    (rawItems = []) =>
      rawItems.map((item) => ({
        id: item?.id,
        productId: item?.product_id ?? item?.productId,
        name: item?.name ?? item?.product?.name ?? "Producto",
        description: item?.description ?? item?.product?.description,
        category: item?.category ?? item?.product?.category ?? "General",
        price: Number(item?.price ?? item?.product?.price ?? 0),
        stock: Number(item?.stock ?? item?.product?.stock ?? 0),
        image: item?.image ?? item?.product?.image,
        quantity: Number(item?.quantity ?? 0),
      })),
    []
  );

  const fetchCart = useCallback(async () => {
    if (!hasAuthToken()) {
      setItems([]);
      return;
    }

    try {
      setLoading(true);
      const { data } = await apiClient.get("/cart");
      setItems(normalizeItems(data?.items ?? []));
      setError(null);
    } catch (err) {
      setError(
        err?.response?.data?.message ??
          "No pudimos recuperar tu carrito. Intenta nuevamente."
      );
    } finally {
      setLoading(false);
    }
  }, [normalizeItems]);

  const withSync = useCallback(
    async (requestFn) => {
      if (!hasAuthToken()) {
        const authError = new Error(
          "Necesitas iniciar sesión para operar con el carrito."
        );
        setError(authError.message);
        throw authError;
      }

      try {
        setSyncing(true);
        await requestFn();
        await fetchCart();
      } catch (err) {
        const friendlyMessage =
          err?.response?.data?.message ?? "Ocurrió un problema con el carrito.";
        setError(friendlyMessage);
        throw new Error(friendlyMessage);
      } finally {
        setSyncing(false);
      }
    },
    [fetchCart]
  );

  const addItem = useCallback(
    (productId, quantity) =>
      withSync(() =>
        apiClient.post("/cart/items", {
          product_id: productId,
          quantity,
        })
      ),
    [withSync]
  );

  const updateItem = useCallback(
    (itemId, quantity) =>
      withSync(() =>
        apiClient.put(`/cart/items/${itemId}`, {
          quantity,
        })
      ),
    [withSync]
  );

  const removeItem = useCallback(
    (itemId) => withSync(() => apiClient.delete(`/cart/items/${itemId}`)),
    [withSync]
  );

  const clearCart = useCallback(
    () => withSync(() => apiClient.delete("/cart")),
    [withSync]
  );

  useEffect(() => {
    fetchCart();
  }, [fetchCart, token]);

  const totals = useMemo(() => {
    const summary = items.reduce(
      (acc, item) => {
        const quantity = Number(item.quantity ?? 0);
        const price = Number(
          item.price ?? item.product?.price ?? item.unit_price ?? 0
        );

        acc.count += quantity;
        acc.total += quantity * price;
        return acc;
      },
      { count: 0, total: 0 }
    );

    return summary;
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      loading,
      syncing,
      error,
      cartCount: totals.count,
      cartTotal: totals.total,
      fetchCart,
      addItem,
      updateItem,
      removeItem,
      clearCart,
    }),
    [items, loading, syncing, error, totals, fetchCart, addItem, updateItem, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart debe ser utilizado dentro de CartProvider");
  }
  return ctx;
};

