import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "contexts/auth";
import { useCart } from "contexts/cart";
import { useWishList } from "contexts/wishlist";
import {
	deleteProductInWishList,
	postToCart,
	postToWishList,
	updateProductInCart,
} from "services/user";

export const useDocumentTitle = () => {
	const setDocumentTitle = (title) => (document.title = title);
	return { setDocumentTitle };
};

export const useToast = () => {
	const showToast = (
		toastText = "Successfully completed task!",
		toastTheme = "success"
	) => {
		toast[toastTheme](toastText, {
			position: "top-right",
			autoClose: 2000,
			hideProgressBar: false,
			closeOnClick: true,
			pauseOnHover: true,
			draggable: true,
			progress: undefined,
		});
	};
	return { showToast };
};

export const useMedia = (mediaQuery) => {
	const [mediaQueryMatch, setMediaQueryMatch] = useState(
		() => window.matchMedia(mediaQuery).matches
	);

	useEffect(() => {
		const mediaQueryList = window.matchMedia(mediaQuery);
		const handler = (event) => setMediaQueryMatch(event.matches);

		setMediaQueryMatch(mediaQueryList.matches);
		mediaQueryList.addEventListener("change", handler);
		return () => mediaQueryList.removeEventListener("change", handler);
	}, [mediaQuery]);

	return mediaQueryMatch;
};

export const useOutsideClick = (ref, handler) => {
	const handlerRef = useRef(handler);
	handlerRef.current = handler;

	useEffect(() => {
		const handleOutsideClick = (event) => {
			if (!ref || !ref.current) return;
			if (ref.current === event.target || ref.current.contains(event.target)) {
				return;
			}
			handlerRef.current();
		};

		document.addEventListener("click", handleOutsideClick);
		return () => document.removeEventListener("click", handleOutsideClick);
	}, [ref]);
};

export const useUpdateCart = () => {
	const { showToast } = useToast();
	const { cartDispatch } = useCart();
	const {
		authState: { token },
	} = useAuth();

	const callUpdateProductInCart = async (
		_id,
		operation,
		showToastAfterCall = true
	) => {
		try {
			const {
				data: { cart },
			} = await updateProductInCart(_id, token, operation);

			if (showToastAfterCall) {
				showToast("Item quantity updated in cart!", "success");
			}

			cartDispatch({
				type: "SET_CART_ITEMS",
				payload: { cartItems: cart, error: null, loading: false },
			});
			return true;
		} catch (error) {
			showToast(
				"Failed to update item quantity in cart. Please try again later.",
				"error"
			);
		}
		return false;
	};

	return { callUpdateProductInCart };
};

/**
 * Shared cart & wishlist actions for any book card, detail page, or modal.
 */
export const useBookActions = (book, redirectFrom = "/products") => {
	const {
		authState: { isAuth, token },
	} = useAuth();
	const {
		cartState: { cartItems },
		cartDispatch,
	} = useCart();
	const {
		wishListState: { wishListItems },
		wishListDispatch,
	} = useWishList();
	const { showToast } = useToast();
	const navigate = useNavigate();
	const [busy, setBusy] = useState(false);

	const bookId = book?._id;
	const inCart = Boolean(bookId && cartItems?.some((item) => item._id === bookId));
	const inWishlist = Boolean(
		bookId && wishListItems?.some((item) => item._id === bookId)
	);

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
			const {
				data: { cart },
			} = await postToCart(book, token);
			cartDispatch({
				type: "SET_CART_ITEMS",
				payload: { cartItems: cart, error: null, loading: false },
			});
			showToast("Added to cart", "success");
		} catch (err) {
			showToast(
				err?.response?.data?.message ||
					"Failed to add to cart. Please try again.",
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
			const {
				data: { wishlist },
			} = inWishlist
				? await deleteProductInWishList(bookId, token)
				: await postToWishList(book, token);
			wishListDispatch({
				type: "ADD_TO_WISHLIST",
				payload: { wishListItems: wishlist, error: null, loading: false },
			});
			showToast(
				inWishlist ? "Removed from wishlist" : "Saved to wishlist",
				"success"
			);
		} catch {
			showToast("Failed to update wishlist.", "error");
		} finally {
			setBusy(false);
		}
	};

	return { inCart, inWishlist, busy, addToCart, toggleWishlist };
};
