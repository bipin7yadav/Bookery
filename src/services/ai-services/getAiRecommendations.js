import { api } from "../api";

export const getAiRecommendations = ({ query, maxPrice, genre }) =>
	api.post("/ai/recommend", { query, maxPrice, genre });
