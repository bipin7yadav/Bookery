import { api } from "../api";

export const getSimilarProducts = (productId, limit = 4) =>
	api.get(`/products/${productId}/similar`, { params: { limit } });
