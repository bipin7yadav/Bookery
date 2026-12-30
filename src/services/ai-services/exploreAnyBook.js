import { api } from "../api";

export const exploreAnyBook = (payload) =>
	api.post("/ai/book-explorer", payload);
