import { api } from "../api";

export const getPersonalizedPicks = (limit = 4) =>
	api.get("/ai/for-you", { params: { limit } });
