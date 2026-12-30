import { api } from "../api";

const deleteProductInWishList = async (productId, token) =>
	api.delete(`/users/wishlist/${productId}`, {
		headers: token ? { Authorization: `Bearer ${token}` } : undefined,
	});

export { deleteProductInWishList };
