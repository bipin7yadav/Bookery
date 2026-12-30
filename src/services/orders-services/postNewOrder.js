import { api } from "../api";

export const postNewOrder = (token, order) =>
	api.post(
		"/users/orders",
		{ order },
		{ headers: token ? { Authorization: `Bearer ${token}` } : undefined }
	);
