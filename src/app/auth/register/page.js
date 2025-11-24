"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";

const initialState = {
  email: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  const router = useRouter();
  const { register, isAuthenticated, loading } = useAuth();
  const [form, setForm] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, loading, router]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await register({ email: form.email, password: form.password });
      router.push("/");
    } catch (err) {
      setError(
        err?.response?.data?.message ??
          err?.message ??
          "No pudimos crear tu cuenta. Intenta nuevamente."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto mt-10 w-full max-w-md rounded-3xl bg-white/90 p-8 shadow-card ring-1 ring-slate-100">
      <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
        Comienza ahora
      </p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-900">
        Crear cuenta
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Regístrate con tu correo para guardar tu carrito y pagar con Fintoc.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
          Correo electrónico
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-slate-900 outline-none ring-pepe-accent focus:ring-2"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
          Contraseña
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-slate-900 outline-none ring-pepe-accent focus:ring-2"
            required
            minLength={6}
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
          Confirmar contraseña
          <input
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-slate-900 outline-none ring-pepe-accent focus:ring-2"
            required
            minLength={6}
          />
        </label>

        {error && (
          <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-pepe-accent px-4 py-3 text-center text-lg font-semibold text-white transition hover:bg-pepe-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Creando..." : "Registrarme"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        ¿Ya tienes cuenta?{" "}
        <Link href="/auth/login" className="text-pepe-accent underline">
          Inicia sesión
        </Link>
      </p>
    </section>
  );
}

