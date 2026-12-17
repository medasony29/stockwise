export const DEFAULT_LOW_STOCK_THRESHOLD = 10;
export const LOW_STOCK_THRESHOLD = DEFAULT_LOW_STOCK_THRESHOLD;
const THRESHOLD_STORAGE_KEY = "stockwise_low_stock_threshold";

export function normalizeThreshold(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_LOW_STOCK_THRESHOLD;
  const rounded = Math.floor(num);
  if (rounded < 1) return 1;
  if (rounded > 999) return 999;
  return rounded;
}

export function getStoredLowStockThreshold() {
  try {
    const saved = window.localStorage.getItem(THRESHOLD_STORAGE_KEY);
    if (saved === null) return DEFAULT_LOW_STOCK_THRESHOLD;
    return normalizeThreshold(saved);
  } catch {
    return DEFAULT_LOW_STOCK_THRESHOLD;
  }
}

export function saveLowStockThreshold(value) {
  const normalized = normalizeThreshold(value);
  try {
    window.localStorage.setItem(THRESHOLD_STORAGE_KEY, String(normalized));
  } catch {
    // Ignore storage errors in restricted environments
  }
  return normalized;
}

export function getStockStatus(quantity, threshold = DEFAULT_LOW_STOCK_THRESHOLD) {
  const qty = Number(quantity) || 0;
  const limit = normalizeThreshold(threshold);

  if (qty <= 0) {
    return {
      key: "out_of_stock",
      label: "Out of Stock",
      variant: "danger",
    };
  }
  if (qty <= limit) {
    return {
      key: "low_stock",
      label: "Low Stock",
      variant: "warning",
    };
  }
  return {
    key: "in_stock",
    label: "In Stock",
    variant: "success",
  };
}

export function formatCurrency(value) {
  const num = Number(value) || 0;
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function computeInventoryMetrics(
  products = [],
  threshold = DEFAULT_LOW_STOCK_THRESHOLD
) {
  let totalQuantity = 0;
  let totalValue = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;
  let inStockCount = 0;
  const categoryMap = new Map();

  for (const product of products) {
    const qty = Number(product.quantity) || 0;
    const price = Number(product.price) || 0;
    const value = qty * price;

    totalQuantity += qty;
    totalValue += value;

    const status = getStockStatus(qty, threshold);
    if (status.key === "out_of_stock") {
      outOfStockCount += 1;
    } else if (status.key === "low_stock") {
      lowStockCount += 1;
    } else {
      inStockCount += 1;
    }

    const catName = product.category?.trim() || "Uncategorized";
    const existing = categoryMap.get(catName) || {
      name: catName,
      count: 0,
      quantity: 0,
      value: 0,
    };
    existing.count += 1;
    existing.quantity += qty;
    existing.value += value;
    categoryMap.set(catName, existing);
  }

  const categories = Array.from(categoryMap.values()).sort(
    (a, b) => b.value - a.value
  );

  return {
    totalProducts: products.length,
    totalQuantity,
    totalValue,
    lowStockCount,
    outOfStockCount,
    inStockCount,
    attentionCount: lowStockCount + outOfStockCount,
    categories,
  };
}
