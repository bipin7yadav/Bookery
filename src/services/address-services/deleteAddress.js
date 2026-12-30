import { api } from "../api";

const deleteAddress = (authToken, addressId) =>
	api.delete(`/users/addresses/${addressId}`, {
		headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
	});

export { deleteAddress };
