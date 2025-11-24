"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";
import apiClient from "@/lib/api";
import { formatCurrency, formatQuantity } from "@/lib/formatters";

const getCartItemId = (item) =>
  item?.id ??
  item?._id ??
  item?.cart_item_id ??
  item?.cartItemId ??
  item?.product_id ??
  item?.productId;

const paymentPartners = [
  "Visa",
  "Mastercard",
  "BancoEstado",
  "Banco de Chile",
  "Fintoc",
];

export default function CartPage() {
  const { items, loading, syncing, cartTotal, updateItem, removeItem } =
    useCart();

  const [drafts, setDrafts] = useState({});
  const [stocks, setStocks] = useState({});
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const [widgetReady, setWidgetReady] = useState(false);

  useEffect(() => {
    const nextDrafts = items.reduce((acc, item) => {
      const id = getCartItemId(item);
      if (id) {
        acc[id] = item.quantity ?? 1;
      }
      return acc;
    }, {});
    setDrafts(nextDrafts);
  }, [items]);

  useEffect(() => {
    const fetchStock = async (productId) => {
      try {
        const { data } = await apiClient.get(`/products/${productId}/stock`);
        const remoteStock =
          Number(
            data?.stock ??
              data?.available ??
              data?.qty ??
              data?.quantity ??
              0
          ) || 0;

        setStocks((prev) => ({
          ...prev,
          [productId]: remoteStock,
        }));
      } catch {
        // ignorar, mantenemos stock previo
      }
    };

    const uniqueProductIds = Array.from(
      new Set(
        items
          .map((item) => item.productId ?? item.product_id)
          .filter(Boolean)
      )
    );

    uniqueProductIds.forEach((productId) => {
      if (stocks[productId] === undefined) {
        fetchStock(productId);
      }
    });
  }, [items, stocks]);

  const getAvailableStock = (item) => {
    const productId = item.productId ?? item.product_id;
    const remoteStock = productId ? stocks[productId] : undefined;
    return Number(
      remoteStock ??
        item.stock ??
        item.product?.stock ??
        item?.product_stock ??
        0
    );
  };

  const clampToStock = (quantity, stock) => {
    const parsedQuantity = Math.max(1, Number(quantity) || 1);
  if (!stock || stock <= 0) {
      return parsedQuantity;
    }
    return Math.min(parsedQuantity, stock);
  };

  const handleQuantityChange = (item, value) => {
    const itemId = getCartItemId(item);
    if (!itemId) return;
    const stock = getAvailableStock(item);
    const safeValue = clampToStock(value, stock);
    setDrafts((prev) => ({ ...prev, [itemId]: safeValue }));
  };

  const handleUpdate = async (item) => {
    const itemId = getCartItemId(item);
    if (!itemId) return;
    const stock = getAvailableStock(item);
    const desired = drafts[itemId];
    const safeValue = clampToStock(desired, stock);
    if (safeValue !== desired) {
      setDrafts((prev) => ({ ...prev, [itemId]: safeValue }));
    }
    await updateItem(itemId, safeValue);
  };

  const handleRemove = async (item) => {
    const itemId = getCartItemId(item);
    if (!itemId) return;
    await removeItem(itemId);
  };

  const handleStep = (item, direction) => {
    const itemId = getCartItemId(item);
    if (!itemId) return;
    const stock = getAvailableStock(item);
    const current = drafts[itemId] ?? item.quantity ?? 1;
    const next =
      direction === "inc"
        ? current + 1
        : Math.max(1, current - 1);
    const safeValue = clampToStock(next, stock);
    setDrafts((prev) => ({ ...prev, [itemId]: safeValue }));
  };

  const lineItems = useMemo(
    () =>
      items.map((item) => {
        const id = getCartItemId(item);
        const quantity = drafts[id] ?? item.quantity ?? 1;
        const price = Number(item?.price ?? 0);
        return {
          id,
          productId: item.productId ?? item.product_id,
          name: item.name ?? "Producto",
          category: item.category ?? "General",
          quantity,
          price,
          subtotal: quantity * price,
          stock: item.stock,
          image: item.image,
        };
      }),
    [items, drafts]
  );

  const openWidget = (sessionToken, publicKey, sessionId) => {
    const finscript = window.Fintoc;
    if (!finscript) {
      setPaymentError(
        "No pudimos cargar el widget de Fintoc. Reintenta en unos segundos."
      );
      setPaying(false);
      return;
    }

    const widget = finscript.create({
      sessionToken,
      publicKey,
      product: "payments",
      onSuccess: () => {
        window.location.href = `${process.env.NEXT_PUBLIC_FINTOC_RETURN_URL}?sessionId=${sessionId}`;
      },
      onExit: () => {
        setPaying(false);
        setPaymentError("Pago cancelado. Puedes intentarlo nuevamente.");
      },
    });

    widget.open();
  };

  const handlePayWithFintoc = async () => {
    setPaymentError(null);
    if (typeof window !== "undefined" && !window.Fintoc) {
      setPaymentError(
        "Estamos cargando el widget de Fintoc. Inténtalo nuevamente en unos segundos."
      );
      return;
    }

    setPaying(true);
    try {
      const { data } = await apiClient.post("/purchase/start");
      const checkoutSession = data?.checkoutSession ?? data?.session ?? data;
      const sessionToken =
        checkoutSession?.session_token ?? checkoutSession?.sessionToken;
      const publicKey = data?.publicKey ?? process.env.NEXT_PUBLIC_FINTOC_PUBLIC_KEY;
      const sessionId = checkoutSession?.id;

      if (!sessionToken || !publicKey || !sessionId) {
        throw new Error("La respuesta del backend no contiene la sesión de pago.");
      }

      openWidget(sessionToken, publicKey, sessionId);
    } catch (err) {
      setPaymentError(
        err?.response?.data?.message ??
          err?.message ??
          "No pudimos iniciar el pago con Fintoc."
      );
      setPaying(false);
    }
  };

  const showEmpty = !loading && lineItems.length === 0;

  return (
    <>
      <Script
        src="https://js.fintoc.com/v1/"
        strategy="lazyOnload"
        onLoad={() => setWidgetReady(true)}
        onError={() =>
          setPaymentError(
            "No pudimos cargar el widget de Fintoc. Revisa tu conexión."
          )
        }
      />
      <section className="space-y-8">
      <div className="space-y-2">
        <p className="text-sm uppercase tracking-widest text-slate-500">
          Resumen
        </p>
        <h1 className="text-4xl font-semibold text-slate-900">
          Tu carrito
        </h1>
        <p className="text-slate-500">
          Gestiona cantidades, elimina productos y finaliza con Fintoc.
        </p>
      </div>

      {loading ? (
        <div className="rounded-3xl bg-white/80 p-8 shadow-card">
          <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      ) : showEmpty ? (
        <div className="rounded-3xl bg-white/80 p-8 text-center shadow-card">
          <p className="text-lg font-semibold text-slate-700">
            El carrito está vacío.
          </p>
          <p className="mt-2 text-slate-500">
            Vuelve a la tienda y agrega tus productos favoritos.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-full bg-pepe-accent px-5 py-2 font-semibold text-white"
          >
            Ir a la tienda
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {lineItems.map((item) => {
              const availableStock = getAvailableStock(item);
              const disableIncrease =
                availableStock > 0 && item.quantity >= availableStock;

              return (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 rounded-3xl bg-white/90 p-4 shadow-card ring-1 ring-slate-100 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="text-xs uppercase text-slate-400">
                      {item.category}
                    </p>
                    <h2 className="text-xl font-semibold text-slate-900">
                      {item.name}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {formatCurrency(item.price)} c/u
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 md:flex-row md:items-center">
                    <div className="text-sm text-slate-500">
                      Cantidad
                      <div className="mt-2 flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2">
                        <button
                          type="button"
                          onClick={() => handleStep(item, "dec")}
                          className="h-8 w-8 rounded-full border border-slate-300 text-lg leading-none text-slate-600 transition hover:border-slate-500 disabled:opacity-40"
                          disabled={item.quantity <= 1}
                        >
                          −
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={availableStock > 0 ? availableStock : undefined}
                          value={item.quantity}
                          onChange={(event) =>
                            handleQuantityChange(item, event.target.value)
                          }
                          className="quantity-input w-20 border-none text-center text-base text-slate-900 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleStep(item, "inc")}
                          className="h-8 w-8 rounded-full border border-slate-300 text-lg leading-none text-slate-600 transition hover:border-slate-500 disabled:opacity-40"
                          disabled={disableIncrease}
                        >
                          +
                        </button>
                      </div>
                      {disableIncrease && (
                        <p className="mt-1 text-xs text-rose-400">
                          Stock máximo alcanzado.
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleUpdate(item)}
                      className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-pepe-accent hover:bg-pepe-accent hover:text-white"
                      disabled={syncing}
                    >
                      Actualizar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(item)}
                      className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-500 transition hover:bg-rose-50"
                      disabled={syncing}
                    >
                      Eliminar
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-xs uppercase text-slate-400">
                      Subtotal
                    </p>
                    <p className="text-2xl font-semibold text-slate-900">
                      {formatCurrency(item.subtotal)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <section className="grid gap-6 lg:grid-cols-[3fr,2fr]">
            <div className="rounded-3xl bg-white/90 p-6 shadow-card ring-1 ring-slate-100">
              <p className="text-sm uppercase text-slate-500">Pago seguro</p>
              <h3 className="mt-2 text-2xl font-semibold text-slate-900">
                Integrado con Fintoc
              </h3>
              <p className="mt-2 text-slate-500">
                Tus datos financieros nunca pasan por nuestros servidores. Fintoc
                se encarga de la conexión bancaria.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                {paymentPartners.map((partner) => (
                  <span
                    key={partner}
                    className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600"
                  >
                    {partner}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-3xl bg-pepe-surface p-6 text-white shadow-card">
              <div className="flex items-center justify-between text-sm text-slate-300">
                <span>Items</span>
                <span>{formatQuantity(lineItems.length)}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-slate-300">
                <span>Total</span>
                <span className="text-3xl font-bold text-white">
                  {formatCurrency(cartTotal)}
                </span>
              </div>

              {paymentError && (
                <p className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                  {paymentError}
                </p>
              )}

              <button
                type="button"
                onClick={handlePayWithFintoc}
                disabled={
                  paying ||
                  syncing ||
                  !widgetReady ||
                  lineItems.length === 0
                }
                className="rounded-2xl bg-pepe-accent px-4 py-3 text-center text-lg font-semibold text-white transition hover:bg-pepe-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paying ? "Conectando con Fintoc..." : "Pagar con Fintoc"}
              </button>
              {!widgetReady && (
                <p className="text-xs text-slate-300">
                  Cargando widget de Fintoc…
                </p>
              )}

              <Link
                href="/"
                className="rounded-2xl border border-white/30 px-4 py-3 text-center font-semibold text-white transition hover:bg-white/10"
              >
                Continuar comprando
              </Link>
            </div>
          </section>
        </>
      )}
    </section>
    </>
  );
}

