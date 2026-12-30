import { api } from "../api";

export const getProductInsights = (productId) =>
	api.get(`/ai/insights/${productId}`);
