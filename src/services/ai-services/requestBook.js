import { api } from "../api";

export const requestBook = (payload) =>
	api.post("/ai/book-requests", payload);
