import { createContext, useContext, useEffect, useReducer } from "react";

import { fetchCartItems } from "services";
import { useAuth } from "./";
import { cartReducerFunction, couponOptions } from "reducers/";

const initialCartState = {
	cartItems: [],
	loading: true,
	error: null,
	couponOptionsModalVisibility: false,
	selectedCoupon: null,
	checkoutData: null,
};

const CartContext = createContext(initialCartState);
const { Provider } = CartContext;

const CartProvider = ({ children }) => {
	const {
		authState: { isAuth, token },
	} = useAuth();

	useEffect(() => {
		if (isAuth) {
			fetchCartItems(cartDispatch, token);
		} else {
			cartDispatch({
				type: "INIT_CART_ITEMS",
				payload: { cartItems: [], error: null, loading: false },
			});
		}
	}, [isAuth, token]);

	const [cartState, cartDispatch] = useReducer(
		cartReducerFunction,
		initialCartState
	);

	return (
		<Provider value={{ cartDispatch, cartState, couponOptions }}>
			{children}
		</Provider>
	);
};

const useCart = () => useContext(CartContext);

export { useCart, CartProvider };
