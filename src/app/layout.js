import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import NavBar from "@/components/NavBar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Pepe Store",
  description:
    "Catálogo minimalista con pago vía Fintoc. Compra tus productos favoritos en segundos.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-pepe-background text-slate-900`}
      >
        <AuthProvider>
          <CartProvider>
            <div className="min-h-screen bg-pepe-background">
              <NavBar />
              <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 md:px-8">
                {children}
              </main>
            </div>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
