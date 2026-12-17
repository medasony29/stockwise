const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/products";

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
  const url = query ? `${API_BASE_URL}?${query}` : API_BASE_URL;
  return request(url);
}

export async function createProduct(productData) {
  return request(API_BASE_URL, {
    method: "POST",
    body: JSON.stringify(productData),
  });
}

export async function updateProduct(id, productData) {
  return request(`${API_BASE_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(productData),
  });
}

export async function deleteProduct(id) {
  return request(`${API_BASE_URL}/${id}`, {
    method: "DELETE",
  });
}
