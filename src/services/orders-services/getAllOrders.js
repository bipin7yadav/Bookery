import { api } from "../api";

export const getAllOrders = (token) =>
	api.get("/users/orders", {
		headers: token ? { Authorization: `Bearer ${token}` } : undefined,
	});
