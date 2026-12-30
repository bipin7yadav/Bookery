import { api } from "../api";

const postToWishList = async (product, token) =>
	api.post(
		"/users/wishlist",
		{ product: { ...product } },
		{
			headers: token ? { Authorization: `Bearer ${token}` } : undefined,
		}
	);

export { postToWishList };
