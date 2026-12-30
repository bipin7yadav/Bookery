import { api } from "../api";

export const semanticSearch = (q, limit = 12) =>
	api.get("/ai/search", { params: { q, limit } });
