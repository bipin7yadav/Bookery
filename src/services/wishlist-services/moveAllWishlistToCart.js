import { api } from "../api";

const moveAllWishlistToCart = (token) =>
	api.post(
		"/users/wishlist/move-all-to-cart",
		{},
		{ headers: token ? { Authorization: `Bearer ${token}` } : undefined }
	);

export { moveAllWishlistToCart };
