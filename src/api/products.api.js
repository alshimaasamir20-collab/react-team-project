import axios from "axios";

const BASE_URL = "https://e-commerce-api-3wara.vercel.app";
const PAGE_LIMIT = 100;

const api = axios.create({
  baseURL: BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);

function assertApiSuccess(data) {
  if (data?.success === false) {
    throw new Error(data.message || "The API rejected the request.");
  }
}

function extractProducts(data) {
  const products =
    data?.products ??
    data?.data?.products ??
    data?.data ??
    data?.results ??
    data;

  if (!Array.isArray(products)) {
    throw new Error("The products API returned an unexpected response.");
  }

  return products;
}

function extractProduct(data) {
  const product = data?.product ?? data?.data?.product ?? data?.data ?? data;

  if (!product || typeof product !== "object" || Array.isArray(product)) {
    throw new Error("The product API returned an unexpected response.");
  }

  return product;
}

export async function getProducts({ signal } = {}) {
  const products = [];
  let page = 1;

  while (true) {
    const response = await api.get("/products", {
      params: { page, limit: PAGE_LIMIT },
      signal,
    });

    assertApiSuccess(response.data);
    products.push(...extractProducts(response.data));

    const reportedPages = Number(
      response.data?.totalPages ?? response.data?.data?.totalPages,
    );

    if (!Number.isInteger(reportedPages) || reportedPages <= page) break;

    page += 1;
  }

  return products;
}

export async function getProduct(id, { signal } = {}) {
  const response = await api.get(`/products/${encodeURIComponent(id)}`, {
    signal,
  });
  assertApiSuccess(response.data);
  return extractProduct(response.data);
}

export async function createProduct(formData) {
  const response = await api.post("/products", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  assertApiSuccess(response.data);
  return extractProduct(response.data);
}

export async function updateProduct(id, formData) {
  const response = await api.patch(
    `/products/update/${encodeURIComponent(id)}`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  assertApiSuccess(response.data);
  return extractProduct(response.data);
}

export async function deleteProduct(id) {
  const response = await api.delete(`/products/${encodeURIComponent(id)}`);
  assertApiSuccess(response.data);
  return response.data;
}

export function getApiErrorMessage(error, fallback) {
  const status = error?.response?.status;

  if (status === 401) {
    return "Your session is missing or expired. Please sign in again.";
  }

  if (status === 403) {
    return "Only an administrator can manage products.";
  }

  return error?.response?.data?.message || error?.message || fallback;
}

export default api;
