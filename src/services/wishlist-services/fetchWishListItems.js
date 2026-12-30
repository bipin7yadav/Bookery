import { api } from "../api";

const fetchWishListItems = async (wishListDispatch, token) => {
	try {
		const {
			data: { wishlist },
		} = await api.get("/users/wishlist", {
			headers: token ? { Authorization: `Bearer ${token}` } : undefined,
		});

		wishListDispatch({
			type: "INIT_WISHLIST_ITEMS",
			payload: {
				wishListItems: wishlist,
				error: null,
				loading: false,
			},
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

export { fetchWishListItems };
