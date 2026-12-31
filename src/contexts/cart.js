import { createContext, useContext, useEffect, useReducer } from "react";
import { fetchCartItems } from "services/user";
import { useAuth } from "./auth";

export const couponOptions = [
	{
		id: 1,
		coupon: "10% off on orders above ₹999",
		discount: 10,
		minValue: 999,
	},
	{
		id: 2,
		coupon: "20% off on orders above ₹1999",
		discount: 20,
		minValue: 1999,
	},
];

const cartReducer = (
	prevCartState,
	{
		type,
		payload: {
			cartItems,
			error,
			loading,
			modalVisibility,
			selectedCoupon,
			checkoutData,
			address,
		},
	}
) => {
	switch (type) {
		case "INIT_CART_ITEMS":
			return {
				...prevCartState,
				cartItems,
				error,
				loading,
				couponOptionsModalVisibility: false,
				selectedCoupon: null,
				checkoutData: null,
			};
		case "INIT_CART_FAILURE":
			return { ...prevCartState, error, loading };
		case "SET_CART_ITEMS":
			return { ...prevCartState, cartItems, error, loading };
		case "SET_COUPON_OPTIONS_MODAL_VISIBILITY":
			return {
				...prevCartState,
				couponOptionsModalVisibility: modalVisibility,
			};
		case "SET_SELECTED_COUPON":
			return {
				...prevCartState,
				selectedCoupon: couponOptions.find(
					(option) => option.id === selectedCoupon
				),
			};
		case "SET_CHECKOUT_DATA":
			return { ...prevCartState, checkoutData };
		case "SET_CHECKOUT_ADDRESS":
			return {
				...prevCartState,
				checkoutData: { ...prevCartState.checkoutData, address },
			};
		default:
			return { ...prevCartState };
	}
};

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

export const CartProvider = ({ children }) => {
	const {
		authState: { isAuth, token },
	} = useAuth();
	const [cartState, cartDispatch] = useReducer(cartReducer, initialCartState);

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

	return (
		<Provider value={{ cartDispatch, cartState, couponOptions }}>
			{children}
		</Provider>
	);
};

export const useCart = () => useContext(CartContext);
