import { createContext, useContext, useEffect, useReducer } from "react";
import { fetchWishListItems } from "services/user";
import { useAuth } from "./auth";

const wishListReducer = (
	prevWishListState,
	{ type, payload: { wishListItems, error, loading } }
) => {
	switch (type) {
		case "INIT_WISHLIST_ITEMS":
		case "ADD_TO_WISHLIST":
			return { ...prevWishListState, wishListItems, error, loading };
		case "ADD_TO_WISHLIST_FAILURE":
			return { ...prevWishListState, error, loading };
		default:
			return { ...prevWishListState };
	}
};

const initialWishListState = {
	wishListItems: [],
	loading: true,
	error: null,
};

const WishListContext = createContext(initialWishListState);
const { Provider } = WishListContext;

export const WishListProvider = ({ children }) => {
	const {
		authState: { isAuth, token },
	} = useAuth();
	const [wishListState, wishListDispatch] = useReducer(
		wishListReducer,
		initialWishListState
	);

	useEffect(() => {
		if (isAuth) {
			fetchWishListItems(wishListDispatch, token);
		} else {
			wishListDispatch({
				type: "ADD_TO_WISHLIST",
				payload: { wishListItems: [], error: null, loading: false },
			});
		}
	}, [isAuth, token]);

	return (
		<Provider value={{ wishListState, wishListDispatch }}>
			{children}
		</Provider>
	);
};

export const useWishList = () => useContext(WishListContext);
