const clFormatter = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export const formatCurrency = (value = 0) =>
  clFormatter.format(Number.isFinite(value) ? value : 0);

export const formatQuantity = (value = 0) =>
  new Intl.NumberFormat("es-CL").format(Number(value) || 0);

