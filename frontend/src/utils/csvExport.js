import { DEFAULT_LOW_STOCK_THRESHOLD, getStockStatus } from "./inventory.js";

function sanitizeCsvText(value) {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildProductsCsv(
  products = [],
  threshold = DEFAULT_LOW_STOCK_THRESHOLD
) {
  const headers = [
    "Product Name",
    "SKU",
    "Category",
    "Quantity",
    "Unit Price",
    "Total Value",
    "Stock Status",
    "Updated At",
  ];

  const rows = products.map((product) => {
    const qty = Number(product.quantity) || 0;
    const price = Number(product.price) || 0;
    const totalValue = qty * price;
    const status = getStockStatus(qty, threshold);
    const updatedAt = product.updatedAt
      ? new Date(product.updatedAt).toISOString()
      : "";

    return [
      sanitizeCsvText(product.name),
      sanitizeCsvText(product.sku),
      sanitizeCsvText(product.category),
      qty,
      price,
      totalValue,
      sanitizeCsvText(status.label),
      sanitizeCsvText(updatedAt),
    ].join(",");
  });

  return [headers.map(sanitizeCsvText).join(","), ...rows].join("\r\n");
}

export function exportProductsToCsv(
  products = [],
  threshold = DEFAULT_LOW_STOCK_THRESHOLD,
  filenamePrefix = "stockwise-inventory"
) {
  const csvContent = buildProductsCsv(products, threshold);
  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `${filenamePrefix}-${dateStamp}.csv`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return filename;
}
