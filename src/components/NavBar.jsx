"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

const navLinks = [
  { href: "/", label: "Tienda" },
  { href: "/cart", label: "Carrito" },
];

const NavBar = () => {
  const pathname = usePathname();
  const { cartCount } = useCart();
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <header className="bg-pepe-surface text-pepe-text shadow-card">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 md:px-8">
        <Link href="/" className="space-y-1">
          <p className="text-xl font-semibold tracking-wide">Pepe Store</p>
          <p className="text-sm text-pepe-text-muted">
            Gadget hub + pagos instantáneos
          </p>
        </Link>

        <nav className="flex items-center gap-6 text-sm font-medium">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === link.href
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors hover:text-white ${
                  isActive ? "text-white" : "text-pepe-text-muted"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <Link
            href="/cart"
            className="relative flex items-center gap-2 rounded-full border border-pepe-border px-4 py-2 text-pepe-text hover:border-pepe-accent hover:text-white"
          >
            <CartIcon />
            <span>({cartCount})</span>
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <span className="hidden text-sm text-pepe-text-muted md:inline">
                {user?.email}
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-pepe-border px-4 py-2 text-sm font-semibold text-pepe-text transition hover:border-rose-400 hover:text-white"
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="rounded-full border border-pepe-border px-4 py-2 text-sm font-semibold text-pepe-text transition hover:border-pepe-accent hover:text-white"
              >
                Iniciar sesión
              </Link>
              <Link
                href="/auth/register"
                className="rounded-full bg-pepe-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-pepe-accent-soft"
              >
                Registrarse
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

const CartIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className="h-5 w-5"
    aria-hidden
  >
    <path d="M7 4h-2l-1 2v2h2v10h12V8h2V6l-1-2h-2l-1-2H8L7 4zM9 4h6l1 2H8l1-2zm-1 6h8v8H8v-8z" />
  </svg>
);

export default NavBar;

