import { api } from "../api";

const updateProductInCart = async (productId, token, type) =>
	api.post(
		`/users/cart/${productId}`,
		{ action: { type } },
		{ headers: token ? { Authorization: `Bearer ${token}` } : undefined }
	);

export { updateProductInCart };
