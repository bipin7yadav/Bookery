import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, useCart, useWishList } from "contexts";
import { postToCart, postToWishList, deleteProductInWishList } from "services";
import { useToast } from "./useToast";

/**
 * Shared cart & wishlist actions for any book card, detail page, or modal.
 */
export const useBookActions = (book, redirectFrom = "/products") => {
	const { authState: { isAuth, token } } = useAuth();
	const { cartState: { cartItems }, cartDispatch } = useCart();
	const { wishListState: { wishListItems }, wishListDispatch } = useWishList();
	const { showToast } = useToast();
	const navigate = useNavigate();
	const [busy, setBusy] = useState(false);

	const bookId = book?._id;
	const inCart = Boolean(bookId && cartItems?.some((item) => item._id === bookId));
	const inWishlist = Boolean(bookId && wishListItems?.some((item) => item._id === bookId));

	const requireAuth = () => {
		if (isAuth) return true;
		navigate("/login", { state: { from: redirectFrom } });
		return false;
	};

	const addToCart = async (e) => {
		e?.preventDefault?.();
		e?.stopPropagation?.();
		if (!book || book.inStock === false || busy) return;
		if (!requireAuth()) return;
		if (inCart) {
			navigate("/cart");
			return;
		}
		setBusy(true);
		try {
			const { data: { cart } } = await postToCart(book, token);
			cartDispatch({
				type: "SET_CART_ITEMS",
				payload: { cartItems: cart, error: null, loading: false },
			});
			showToast("Added to cart", "success");
		} catch (err) {
			showToast(
				err?.response?.data?.message || "Failed to add to cart. Please try again.",
				"error"
			);
		} finally {
			setBusy(false);
		}
	};

	const toggleWishlist = async (e) => {
		e?.preventDefault?.();
		e?.stopPropagation?.();
		if (!book || book.inStock === false || busy) return;
		if (!requireAuth()) return;
		setBusy(true);
		try {
			const { data: { wishlist } } = inWishlist
				? await deleteProductInWishList(bookId, token)
				: await postToWishList(book, token);
			wishListDispatch({
				type: "ADD_TO_WISHLIST",
				payload: { wishListItems: wishlist, error: null, loading: false },
			});
			showToast(inWishlist ? "Removed from wishlist" : "Saved to wishlist", "success");
		} catch {
			showToast("Failed to update wishlist.", "error");
		} finally {
			setBusy(false);
		}
	};

	return { inCart, inWishlist, busy, addToCart, toggleWishlist };
};
