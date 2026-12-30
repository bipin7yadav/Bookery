import { api } from "../api";

export const getReadingRoadmap = (goal) =>
	api.post("/ai/roadmap", { goal });
