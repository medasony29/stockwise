export const LOW_STOCK_THRESHOLD = 10;

export function getStockStatus(quantity) {
  const qty = Number(quantity) || 0;
  if (qty <= 0) {
    return {
      key: "out_of_stock",
      label: "Out of Stock",
      variant: "danger",
    };
  }
  if (qty <= LOW_STOCK_THRESHOLD) {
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

export function computeInventoryMetrics(products = []) {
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

    const status = getStockStatus(qty);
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
