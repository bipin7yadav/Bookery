import { api } from "../api";

const postToCart = async (product, token) =>
	api.post(
		"/users/cart",
		{ product },
		{
			headers: token ? { Authorization: `Bearer ${token}` } : undefined,
		}
	);

export { postToCart };
