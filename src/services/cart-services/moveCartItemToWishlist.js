import { api } from "../api";

const moveCartItemToWishlist = (productId, token) =>
	api.post(
		`/users/cart/move-to-wishlist/${productId}`,
		{},
		{ headers: token ? { Authorization: `Bearer ${token}` } : undefined }
	);

export { moveCartItemToWishlist };
