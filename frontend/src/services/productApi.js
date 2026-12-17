const PRODUCTS_API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/products";

const API_ROOT = PRODUCTS_API_URL.replace(/\/products\/?$/, "");
const MOVEMENTS_API_URL = `${API_ROOT}/movements`;

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  }

  if (!response.ok) {
    const error = new Error(
      data?.message || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    error.errors = data?.errors || [];
    throw error;
  }

  return data;
}

export async function getProducts(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }
  if (params.category && params.category !== "All") {
    searchParams.set("category", params.category);
  }

  const query = searchParams.toString();
  const url = query ? `${PRODUCTS_API_URL}?${query}` : PRODUCTS_API_URL;
  return request(url);
}

export async function createProduct(productData) {
  return request(PRODUCTS_API_URL, {
    method: "POST",
    body: JSON.stringify(productData),
  });
}

export async function updateProduct(id, productData) {
  return request(`${PRODUCTS_API_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(productData),
  });
}

export async function deleteProduct(id) {
  return request(`${PRODUCTS_API_URL}/${id}`, {
    method: "DELETE",
  });
}

export async function getStockMovements(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.type && params.type !== "ALL") {
    searchParams.set("type", params.type);
  }
  if (params.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }
  if (params.limit) {
    searchParams.set("limit", String(params.limit));
  }

  const query = searchParams.toString();
  const url = query ? `${MOVEMENTS_API_URL}?${query}` : MOVEMENTS_API_URL;
  return request(url);
}

export async function recordStockMovement(movementData) {
  return request(MOVEMENTS_API_URL, {
    method: "POST",
    body: JSON.stringify(movementData),
  });
}
