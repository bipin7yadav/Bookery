import { api } from "../api";

const moveWishlistItemToCart = (productId, token) =>
	api.post(
		`/users/wishlist/move-to-cart/${productId}`,
		{},
		{ headers: token ? { Authorization: `Bearer ${token}` } : undefined }
	);

export { moveWishlistItemToCart };
