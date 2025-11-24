"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import apiClient from "@/lib/api";
import { formatCurrency } from "@/lib/formatters";

const statusMessages = {
  success: "¡Compra exitosa! Hemos confirmado tu pago.",
  pending: "Estamos validando tu pago. Te avisaremos pronto.",
  error: "No pudimos confirmar tu pago. Inténtalo nuevamente.",
};

export default function PurchaseResultPage() {
  const params = useSearchParams();
  const intentId =
    params.get("intentId") ?? params.get("intent_id") ?? params.get("intent");

  const [state, setState] = useState("loading");
  const [details, setDetails] = useState(null);
  const [message, setMessage] = useState("Confirmando el estado de tu pago...");

  useEffect(() => {
    if (!intentId) {
      setState("error");
      setMessage("No encontramos el intentId en la URL.");
      return;
    }

    const fetchStatus = async () => {
      try {
        const { data } = await apiClient.get(`/purchase/status/${intentId}`);
        const status =
          data?.status ??
          data?.fintocStatus ??
          data?.state ??
          "pending";

        const normalized =
          status === "succeeded" || status === "success"
            ? "success"
            : status === "pending"
            ? "pending"
            : "error";

        setState(normalized);
        setDetails({
          orderId: data?.order?.id,
          userId: data?.order?.userId,
          amount: data?.order?.amount,
          status: data?.status,
          fintocStatus: data?.fintocStatus,
        });
        setMessage(statusMessages[normalized] ?? statusMessages.error);
      } catch (err) {
        setState("error");
        setMessage(
          err?.response?.data?.message ??
            "Tuvimos un problema al validar el pago."
        );
      }
    };

    fetchStatus();
  }, [intentId]);

  const badgeStyle = useMemo(() => {
    switch (state) {
      case "success":
        return "bg-emerald-100 text-emerald-700";
      case "pending":
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-rose-100 text-rose-600";
    }
  }, [state]);

  return (
    <section className="mx-auto max-w-3xl rounded-3xl bg-white/90 p-8 text-center shadow-card ring-1 ring-slate-100">
      <p className={`inline-flex rounded-full px-4 py-1 text-sm ${badgeStyle}`}>
        {state === "loading" ? "Validando..." : state.toUpperCase()}
      </p>

      <h1 className="mt-4 text-4xl font-semibold text-slate-900">
        Resultado del pago
      </h1>
      <p className="mt-3 text-slate-500">{message}</p>

      {intentId && (
        <p className="mt-6 text-sm text-slate-400">
          Intent ID: <span className="font-mono text-slate-600">{intentId}</span>
        </p>
      )}

      {details && (
        <div className="mt-6 grid gap-4 text-left sm:grid-cols-2">
          {details.amount !== undefined && (
            <DetailCard
              label="Monto"
              value={formatCurrency(details.amount)}
            />
          )}
          {details.orderId && (
            <DetailCard label="Orden" value={`#${details.orderId}`} />
          )}
          {details.status && (
            <DetailCard label="Estado backend" value={details.status} />
          )}
          {details.fintocStatus && (
            <DetailCard label="Estado Fintoc" value={details.fintocStatus} />
          )}
          {details.userId && (
            <DetailCard label="Usuario" value={`ID ${details.userId}`} />
          )}
        </div>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/"
          className="rounded-2xl bg-pepe-accent px-5 py-3 font-semibold text-white transition hover:bg-pepe-accent-soft"
        >
          Volver a la tienda
        </Link>
        <Link
          href="/cart"
          className="rounded-2xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 transition hover:border-pepe-accent"
        >
          Revisar carrito
        </Link>
      </div>
    </section>
  );
}

const DetailCard = ({ label, value }) => (
  <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
    <p className="uppercase text-xs tracking-wide text-slate-400">{label}</p>
    <p className="mt-1 font-semibold text-slate-800">{value}</p>
  </div>
);

