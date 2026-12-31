import { createContext, useContext, useEffect, useReducer } from "react";
import { fetchCategories, fetchProducts } from "services/catalog";

const productReducer = (
	prevProductState,
	{
		type,
		payload: {
			products,
			categories,
			productsMessages,
			categoriesMessages,
			productItem,
			productItemMessages,
		},
	}
) => {
	switch (type) {
		case "INIT_PRODUCTS_SUCCESS":
			return { ...prevProductState, products, productsMessages };
		case "INIT_PRODUCTS_FAILURE":
			return { ...prevProductState, productsMessages };
		case "INIT_CATEGORIES_SUCCESS":
			return { ...prevProductState, categories, categoriesMessages };
		case "INIT_CATEGORIES_FAILURE":
			return { ...prevProductState, categoriesMessages };
		case "SET_PRODUCT_ITEM":
			return { ...prevProductState, productItem, productItemMessages };
		case "SET_PROUCT_ITEM_MESSAGES":
			return { ...prevProductState, productItemMessages };
		default:
			return { ...prevProductState };
	}
};

const initialProductState = {
	products: [],
	categories: [],
	productsMessages: { loading: true, error: null },
	productItemMessages: { loading: true, error: null },
	categoriesMessages: { loading: true, error: null },
	isOngoingNetworkCall: false,
	productItem: null,
};

const ProductContext = createContext(initialProductState);
const { Provider } = ProductContext;

export const ProductProvider = ({ children }) => {
	const [productState, productDispatch] = useReducer(
		productReducer,
		initialProductState
	);

	useEffect(() => {
		fetchProducts(productDispatch);
		fetchCategories(productDispatch);
	}, []);

	return (
		<Provider value={{ productDispatch, ...productState }}>
			{children}
		</Provider>
	);
};

export const useProduct = () => useContext(ProductContext);
