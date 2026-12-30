import { createContext, useContext, useEffect, useReducer } from "react";
import { ordersReducerFunction } from "reducers";
import { getAllOrders } from "services";
import { useAuth } from "./";

const initialOrdersState = {
	orders: [],
	ordersLoading: true,
	ordersError: null,
};

const OrdersContext = createContext(initialOrdersState);
const { Provider } = OrdersContext;

const OrdersProvider = ({ children }) => {
	const {
		authState: { isAuth, token },
	} = useAuth();

	const [ordersState, ordersDispatch] = useReducer(
		ordersReducerFunction,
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
						error: "Could not load the orders placed. Please try again later.",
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

const useOrders = () => useContext(OrdersContext);

export { useOrders, OrdersProvider };
