import { createContext, useContext, useEffect, useReducer } from "react";
import { getAllOrders } from "services/catalog";
import { useAuth } from "./auth";

const ordersReducer = (
	prevOrdersState,
	{ type, payload: { orders, loading, error } }
) => {
	switch (type) {
		case "SET_ORDERS":
			return { ...prevOrdersState, orders };
		case "SET_ORDERS_LOADER_ERROR":
			return {
				...prevOrdersState,
				ordersLoading: loading,
				ordersError: error,
			};
		default:
			return { ...prevOrdersState };
	}
};

const initialOrdersState = {
	orders: [],
	ordersLoading: true,
	ordersError: null,
};

const OrdersContext = createContext(initialOrdersState);
const { Provider } = OrdersContext;

export const OrdersProvider = ({ children }) => {
	const {
		authState: { isAuth, token },
	} = useAuth();
	const [ordersState, ordersDispatch] = useReducer(
		ordersReducer,
		initialOrdersState
	);

	useEffect(() => {
		if (!isAuth) {
			ordersDispatch({ type: "SET_ORDERS", payload: { orders: [] } });
			ordersDispatch({
				type: "SET_ORDERS_LOADER_ERROR",
				payload: { loading: false, error: null },
			});
			return;
		}

		const fetchOrders = async () => {
			try {
				const {
					data: { orders },
				} = await getAllOrders(token);
				ordersDispatch({
					type: "SET_ORDERS",
					payload: { orders: orders || [] },
				});
				ordersDispatch({
					type: "SET_ORDERS_LOADER_ERROR",
					payload: { loading: false, error: null },
				});
			} catch (error) {
				ordersDispatch({
					type: "SET_ORDERS_LOADER_ERROR",
					payload: {
						loading: false,
						error:
							"Could not load the orders placed. Please try again later.",
					},
				});
			}
		};

		fetchOrders();
	}, [isAuth, token]);

	return (
		<Provider value={{ ...ordersState, ordersDispatch }}>
			{children}
		</Provider>
	);
};

export const useOrders = () => useContext(OrdersContext);
