import { api } from "./api";

const getProductItem = (productId) => api.get(`/products/${productId}`);

export { getProductItem };
