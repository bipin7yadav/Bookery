export { api } from "./api";

export { getAllAddresses } from "./address-services/getAllAddresses";
export { postNewAddress } from "./address-services/postNewAddress";
export { editAddress } from "./address-services/editAddress";
export { deleteAddress } from "./address-services/deleteAddress";

export { clearCartItems } from "./cart-services/clearCartItems";
export { fetchCartItems } from "./cart-services/fetchCartItems";
export { postToCart } from "./cart-services/postToCart";
export { updateProductInCart } from "./cart-services/updateProductInCart";
export { deleteProductInCart } from "./cart-services/deleteProductInCart";
export { moveCartItemToWishlist } from "./cart-services/moveCartItemToWishlist";

export { fetchWishListItems } from "./wishlist-services/fetchWishListItems";
export { postToWishList } from "./wishlist-services/postToWishList";
export { deleteProductInWishList } from "./wishlist-services/deleteProductInWishList";
export { moveWishlistItemToCart } from "./wishlist-services/moveWishlistItemToCart";
export { moveAllWishlistToCart } from "./wishlist-services/moveAllWishlistToCart";

export { initiateLogin } from "./auth-services/initiateLogin";
export { initiateSignup } from "./auth-services/initiateSignup";

export { fetchCategories } from "./fetchCategories";
export { fetchProducts } from "./fetchProducts";
export { getProductItem } from "./getProductItem";

export { getAllOrders } from "./orders-services/getAllOrders";
export { postNewOrder } from "./orders-services/postNewOrder";

export { getAiRecommendations } from "./ai-services/getAiRecommendations";
export { semanticSearch } from "./ai-services/semanticSearch";
export { getProductInsights } from "./ai-services/getProductInsights";
export { getSimilarProducts } from "./ai-services/getSimilarProducts";
export { getPersonalizedPicks } from "./ai-services/getPersonalizedPicks";
export { exploreAnyBook } from "./ai-services/exploreAnyBook";
export { requestBook } from "./ai-services/requestBook";
export { compareBooks } from "./ai-services/compareBooks";
export { getReadingRoadmap } from "./ai-services/getReadingRoadmap";
export { getCartCompanion } from "./ai-services/getCartCompanion";
