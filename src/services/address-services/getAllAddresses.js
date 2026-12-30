import { api } from "../api";

const getAllAddresses = (authToken) =>
	api.get("/users/addresses", {
		headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
	});

export { getAllAddresses };
