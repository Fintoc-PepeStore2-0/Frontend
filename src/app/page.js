"use client";

import { useEffect, useMemo, useState } from "react";
import FiltersBar from "@/components/FiltersBar";
import ProductCard from "@/components/ProductCard";
import apiClient from "@/lib/api";

const initialFilters = {
  search: "",
  category: "all",
  sort: "featured",
};

export default function StorePage() {
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const { data } = await apiClient.get("/products");
        const parsed =
          Array.isArray(data) ? data : data?.products ?? [];
        setProducts(parsed);
        setError(null);
      } catch (err) {
        setError(
          err?.response?.data?.message ??
            "No pudimos cargar la tienda. Intenta nuevamente."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    const unique = new Set(
      products
        .map((item) => item?.category)
        .filter(Boolean)
    );
    return Array.from(unique);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = filters.search.toLowerCase().trim();

    const result = products
      .filter((product) => {
        const name = (product?.name ?? "").toLowerCase();
        const description = (product?.description ?? "").toLowerCase();

        const matchesCategory =
          filters.category === "all" ||
          product?.category === filters.category;

        const matchesSearch =
          !normalizedSearch ||
          name.includes(normalizedSearch) ||
          description.includes(normalizedSearch);

        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        const aName = (a?.name ?? "").toLowerCase();
        const bName = (b?.name ?? "").toLowerCase();
        switch (filters.sort) {
          case "price-asc":
            return (a.price ?? 0) - (b.price ?? 0);
          case "price-desc":
            return (b.price ?? 0) - (a.price ?? 0);
          case "alpha-asc":
            return aName.localeCompare(bName, "es");
          case "alpha-desc":
            return bName.localeCompare(aName, "es");
          default:
            return 0;
        }
      });

    return result;
  }, [products, filters]);

  return (
    <section>
      <div className="mb-6 space-y-2">
        <p className="text-sm uppercase tracking-widest text-slate-500">
          Catálogo
        </p>
        <h1 className="text-4xl font-semibold text-slate-900">
          Encuentra tus esenciales
        </h1>
        <p className="text-slate-500">
          Filtra, ordena y agrega al carrito. El pago final lo hacemos con
          Fintoc.
        </p>
      </div>

      <FiltersBar
        filters={filters}
        categories={categories}
        onFilterChange={setFilters}
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-3xl bg-white/60"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-rose-50 p-6 text-rose-700 ring-1 ring-rose-200">
          {error}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl bg-white/80 p-6 text-center text-slate-500">
          No encontramos productos con esos filtros.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
