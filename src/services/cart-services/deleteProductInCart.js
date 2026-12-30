import { api } from "../api";

const deleteProductInCart = async (productId, token) =>
	api.delete(`/users/cart/${productId}`, {
		headers: token ? { Authorization: `Bearer ${token}` } : undefined,
	});

export { deleteProductInCart };
