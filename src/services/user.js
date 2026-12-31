import { api } from "./api";

const authHeader = (token) =>
	token ? { Authorization: `Bearer ${token}` } : undefined;

// Auth
export const initiateLogin = (formData) =>
	api.post("/auth/login", { data: { ...formData } });

export const initiateSignup = ({ firstName, lastName, email, password }) =>
	api.post("/auth/signup", {
		data: { firstName, lastName, email, password },
	});

// Cart
export const fetchCartItems = async (cartDispatch, token) => {
	try {
		const {
			data: { cart },
		} = await api.get("/users/cart", { headers: authHeader(token) });

		cartDispatch({
			type: "INIT_CART_ITEMS",
			payload: { cartItems: cart, error: null, loading: false },
		});
	} catch (error) {
		cartDispatch({
			type: "INIT_CART_FAILURE",
			payload: {
				error: "Cart items could not be fetched. Try again after sometime",
				loading: false,
			},
		});
	}
};

export const postToCart = async (product, token) =>
	api.post("/users/cart", { product }, { headers: authHeader(token) });

export const updateProductInCart = async (productId, token, type) =>
	api.post(
		`/users/cart/${productId}`,
		{ action: { type } },
		{ headers: authHeader(token) }
	);

export const deleteProductInCart = async (productId, token) =>
	api.delete(`/users/cart/${productId}`, { headers: authHeader(token) });

export const clearCartItems = (token) =>
	api.get("/users/cart/clear", { headers: authHeader(token) });

export const moveCartItemToWishlist = (productId, token) =>
	api.post(
		`/users/cart/move-to-wishlist/${productId}`,
		{},
		{ headers: authHeader(token) }
	);

// Wishlist
export const fetchWishListItems = async (wishListDispatch, token) => {
	try {
		const {
			data: { wishlist },
		} = await api.get("/users/wishlist", { headers: authHeader(token) });

		wishListDispatch({
			type: "INIT_WISHLIST_ITEMS",
			payload: { wishListItems: wishlist, error: null, loading: false },
		});
	} catch (error) {
		wishListDispatch({
			type: "ADD_TO_WISHLIST_FAILURE",
			payload: {
				error: "Wishlist items could not be fetched. Try again after sometime",
				loading: false,
			},
		});
	}
};

export const postToWishList = async (product, token) =>
	api.post(
		"/users/wishlist",
		{ product: { ...product } },
		{ headers: authHeader(token) }
	);

export const deleteProductInWishList = async (productId, token) =>
	api.delete(`/users/wishlist/${productId}`, { headers: authHeader(token) });

export const moveWishlistItemToCart = (productId, token) =>
	api.post(
		`/users/wishlist/move-to-cart/${productId}`,
		{},
		{ headers: authHeader(token) }
	);

export const moveAllWishlistToCart = (token) =>
	api.post(
		"/users/wishlist/move-all-to-cart",
		{},
		{ headers: authHeader(token) }
	);

// Addresses
export const getAllAddresses = (authToken) =>
	api.get("/users/addresses", { headers: authHeader(authToken) });

export const postNewAddress = (authToken, address) =>
	api.post("/users/addresses", { address }, { headers: authHeader(authToken) });

export const editAddress = (authToken, address) =>
	api.post(
		`/users/addresses/${address._id}`,
		{ address },
		{ headers: authHeader(authToken) }
	);

export const deleteAddress = (authToken, addressId) =>
	api.delete(`/users/addresses/${addressId}`, { headers: authHeader(authToken) });
