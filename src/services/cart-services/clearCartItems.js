import { api } from "../api";

export const clearCartItems = (token) =>
	api.get("/users/cart/clear", {
		headers: token ? { Authorization: `Bearer ${token}` } : undefined,
	});
