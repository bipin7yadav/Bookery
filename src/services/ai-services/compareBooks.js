import { api } from "../api";

export const compareBooks = (bookA, bookB) =>
	api.post("/ai/compare", { bookA, bookB });
