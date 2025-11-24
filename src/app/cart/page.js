"use client";

import Link from "next/link";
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
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState(null);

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

  const handleQuantityChange = (item, value) => {
    const itemId = getCartItemId(item);
    if (!itemId) return;
    const parsed = Math.max(1, Number(value) || 1);
    setDrafts((prev) => ({ ...prev, [itemId]: parsed }));
  };

  const handleUpdate = async (item) => {
    const itemId = getCartItemId(item);
    if (!itemId) return;
    await updateItem(itemId, drafts[itemId]);
  };

  const handleRemove = async (item) => {
    const itemId = getCartItemId(item);
    if (!itemId) return;
    await removeItem(itemId);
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

  const handlePayWithFintoc = async () => {
    setPaymentError(null);
    setPaying(true);
    try {
      const { data } = await apiClient.post("/purchase/start");
      const paymentIntent = data?.paymentIntent ?? data?.intent ?? data;
      const widgetToken =
        paymentIntent?.widget_token ?? paymentIntent?.widgetToken;

      if (!widgetToken) {
        throw new Error("El backend no retornó el widget_token.");
      }

      const { default: Fintoc } = await import("@fintoc/fintoc-js");
      const widget = Fintoc.create({
        public_token: process.env.NEXT_PUBLIC_FINTOC_PUBLIC_KEY,
        widget_token: widgetToken,
        onSuccess: () => {
          window.location.href = process.env.NEXT_PUBLIC_FINTOC_RETURN_URL;
        },
        onExit: () => {
          setPaying(false);
        },
      });

      widget.open();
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
            {lineItems.map((item) => (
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
                  <label className="text-sm text-slate-500">
                    Cantidad
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(event) =>
                        handleQuantityChange(item, event.target.value)
                      }
                      className="ml-2 w-24 rounded-xl border border-slate-200 px-3 py-2 text-center text-base text-slate-900 outline-none ring-pepe-accent focus:ring-2"
                    />
                  </label>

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
            ))}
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
                disabled={paying || syncing}
                className="rounded-2xl bg-pepe-accent px-4 py-3 text-center text-lg font-semibold text-white transition hover:bg-pepe-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paying ? "Conectando con Fintoc..." : "Pagar con Fintoc"}
              </button>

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
  );
}

