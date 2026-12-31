import { api } from "./api";

export const compareBooks = (bookA, bookB) =>
	api.post("/ai/compare", { bookA, bookB });

export const exploreAnyBook = (payload) =>
	api.post("/ai/book-explorer", payload);

export const getAiRecommendations = ({ query, maxPrice, genre }) =>
	api.post("/ai/recommend", { query, maxPrice, genre });

export const getCartCompanion = (items) =>
	api.post("/ai/cart-companion", { items });

export const getPersonalizedPicks = (limit = 4) =>
	api.get("/ai/for-you", { params: { limit } });

export const getProductInsights = (productId) =>
	api.get(`/ai/insights/${productId}`);

export const getReadingRoadmap = (goal) =>
	api.post("/ai/roadmap", { goal });

export const getSimilarProducts = (productId, limit = 4) =>
	api.get(`/products/${productId}/similar`, { params: { limit } });

export const requestBook = (payload) =>
	api.post("/ai/book-requests", payload);

export const semanticSearch = (q, limit = 12) =>
	api.get("/ai/search", { params: { q, limit } });
