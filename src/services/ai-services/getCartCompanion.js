import { api } from "../api";

export const getCartCompanion = (items) =>
	api.post("/ai/cart-companion", { items });
