"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/lib/formatters";

const ProductCard = ({ product }) => {
  const { addItem, syncing } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState(null);
  const [pending, setPending] = useState(false);

  const safeStock = Number(product?.stock ?? 0);
  const hasImage = Boolean(product?.image);

  const subtitle = useMemo(
    () => product?.description ?? "Producto destacado de Pepe Store",
    [product?.description]
  );

  const handleQuantity = (operator) => {
    setQuantity((prev) => {
      const next =
        operator === "inc" ? prev + 1 : Math.max(1, prev - 1);
      if (safeStock > 0 && next > safeStock) {
        return safeStock;
      }
      return next;
    });
  };

  const handleManualQuantity = (event) => {
    const value = Number(event.target.value);
    if (Number.isNaN(value) || value <= 0) {
      setQuantity(1);
      return;
    }
    setQuantity(
      safeStock > 0 ? Math.min(value, safeStock) : value
    );
  };

  const handleAdd = async () => {
    if (!product?.id) return;
    setPending(true);
    try {
      await addItem(product.id, quantity);
      setFeedback({ type: "success", message: "Agregado al carrito" });
    } catch (error) {
      setFeedback({
        type: "error",
        message: "No pudimos agregar el producto",
      });
    } finally {
      setPending(false);
      setTimeout(() => setFeedback(null), 2400);
    }
  };

  return (
    <article className="flex flex-col gap-4 rounded-3xl bg-pepe-surface p-4 text-white shadow-card ring-1 ring-pepe-border transition hover:-translate-y-1 hover:ring-pepe-accent">
      <div className="space-y-3">
        <div className="relative h-48 overflow-hidden rounded-2xl bg-slate-900/90">
          {hasImage ? (
            <Image
              src={product.image}
              alt={product?.name ?? "Producto"}
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
              className="object-contain p-4"
              priority={false}
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900" />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        </div>
        <div className="space-y-1">
          <p className="text-lg font-semibold text-white">{product?.name}</p>
          <p className="text-sm text-pepe-text-muted line-clamp-2">
            {subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between text-sm text-slate-300">
          <span className="uppercase tracking-wide text-pepe-text-muted">
            {product?.category ?? "General"}
          </span>
          <span className="font-semibold text-white">
            {formatCurrency(product?.price ?? 0)}
          </span>
        </div>
        <p className="text-xs text-pepe-text-muted">
          Stock: {safeStock > 0 ? safeStock : "∞"}
        </p>
      </div>

      <div className="flex items-center justify-between rounded-2xl bg-pepe-surface-muted px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleQuantity("dec")}
            className="rounded-full border border-white/20 px-3 py-1 text-lg leading-none hover:border-white/60"
          >
            −
          </button>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={handleManualQuantity}
            className="w-16 rounded-xl border-none bg-black/20 text-center text-lg font-semibold outline-none"
          />
          <button
            type="button"
            onClick={() => handleQuantity("inc")}
            className="rounded-full border border-white/20 px-3 py-1 text-lg leading-none hover:border-white/60"
            disabled={safeStock > 0 && quantity >= safeStock}
          >
            +
          </button>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={pending || syncing || (safeStock > 0 && quantity > safeStock)}
          className="rounded-2xl bg-pepe-accent px-4 py-2 font-semibold text-white transition hover:bg-pepe-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Agregando..." : "Agregar"}
        </button>
      </div>

      {feedback && (
        <p
          className={`text-sm ${
            feedback.type === "success" ? "text-emerald-300" : "text-rose-300"
          }`}
        >
          {feedback.message}
        </p>
      )}
    </article>
  );
};

export default ProductCard;

