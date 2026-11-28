import api from "./axios";

export const createProduct = (productData) =>
  api.post("/products", productData, {
    headers: { "Content-Type": undefined },
  });