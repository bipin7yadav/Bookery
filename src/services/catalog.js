import { api } from "./api";

export const fetchCategories = async (productDispatch) => {
	try {
		const {
			data: { categories },
		} = await api.get("/categories");
		productDispatch({
			type: "INIT_CATEGORIES_SUCCESS",
			payload: {
				categories,
				categoriesMessages: {
					error: null,
					loading: false,
				},
			},
		});
	} catch (error) {
		productDispatch({
			type: "INIT_CATEGORIES_FAILURE",
			payload: {
				categoriesMessages: {
					error: "Categories could not be fetched. Try again later.",
					loading: false,
				},
			},
		});
	}
};

export const fetchProducts = async (productDispatch) => {
	try {
		const {
			data: { products },
		} = await api.get("/products");

		productDispatch({
			type: "INIT_PRODUCTS_SUCCESS",
			payload: {
				products,
				productsMessages: {
					error: null,
					loading: false,
				},
			},
		});
	} catch (error) {
		productDispatch({
			type: "INIT_PRODUCTS_FAILURE",
			payload: {
				productsMessages: {
					error: "Products could not be fetched. Try again later.",
					loading: false,
				},
			},
		});
	}
};

export const getProductItem = (productId) => api.get(`/products/${productId}`);

export const getAllOrders = (token) =>
	api.get("/users/orders", {
		headers: token ? { Authorization: `Bearer ${token}` } : undefined,
	});

export const postNewOrder = (token, order) =>
	api.post(
		"/users/orders",
		{ order },
		{ headers: token ? { Authorization: `Bearer ${token}` } : undefined }
	);
