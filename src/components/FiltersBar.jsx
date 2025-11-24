"use client";

const sortOptions = [
  { value: "featured", label: "Destacados" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
  { value: "alpha-asc", label: "Nombre: A-Z" },
  { value: "alpha-desc", label: "Nombre: Z-A" },
];

const FiltersBar = ({ filters, categories, onFilterChange }) => {
  const handleInput = (field, value) => {
    onFilterChange({ ...filters, [field]: value });
  };

  return (
    <section className="mb-8 rounded-2xl bg-white/80 p-4 shadow-card ring-1 ring-slate-200 backdrop-blur">
      <div className="grid gap-4 md:grid-cols-3">
        <label className="flex flex-col gap-2 text-sm font-medium text-slate-500">
          Búsqueda
          <input
            type="text"
            placeholder="Busca por nombre o descripción"
            value={filters.search}
            onChange={(event) => handleInput("search", event.target.value)}
            className="rounded-xl border border-slate-200 bg-white/70 px-4 py-2 text-slate-900 outline-none ring-pepe-accent transition focus:ring-2"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-500">
          Categoría
          <select
            value={filters.category}
            onChange={(event) => handleInput("category", event.target.value)}
            className="rounded-xl border border-slate-200 bg-white/70 px-4 py-2 text-slate-900 outline-none ring-pepe-accent transition focus:ring-2"
          >
            <option value="all">Todas</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-500">
          Ordenar por
          <select
            value={filters.sort}
            onChange={(event) => handleInput("sort", event.target.value)}
            className="rounded-xl border border-slate-200 bg-white/70 px-4 py-2 text-slate-900 outline-none ring-pepe-accent transition focus:ring-2"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
};

export default FiltersBar;

