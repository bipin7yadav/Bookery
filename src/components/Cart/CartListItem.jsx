import React, { useState } from "react";
import { Link } from "react-router-dom";
import { DeleteOutline, FavoriteBorder } from "@mui/icons-material";
import { useAuth, useCart, useWishList } from "contexts/";
import { getSellingPrice } from "utils/";
import { deleteProductInCart, moveCartItemToWishlist } from "services";
import { useToast, useUpdateCart } from "custom-hooks";
import { Button, Badge } from "components/ui";

const CartListItem = ({ cartItem }) => {
	const [loading, setLoading] = useState(false);
	const {
		author,
		bookType,
		coverImg,
		discountPercent,
		originalPrice,
		_id,
		title,
		qty,
		genres,
		inStock = true,
	} = cartItem;

	const sellingPrice = getSellingPrice(originalPrice, discountPercent);
	const lineTotal = sellingPrice * qty;
	const lineOriginalTotal = originalPrice * qty;
	const localeSellingPrice = sellingPrice.toLocaleString("en-IN");
	const localeLineTotal = lineTotal.toLocaleString("en-IN");
	const localeLineOriginalTotal = lineOriginalTotal.toLocaleString("en-IN");

	const { authState: { token } } = useAuth();
	const { showToast } = useToast();
	const { cartDispatch } = useCart();
	const { wishListDispatch } = useWishList();
	const { callUpdateProductInCart } = useUpdateCart();

	const handleQty = async (op) => {
		if (loading) return;
		if (op === "decrement" && qty <= 1) {
			handleRemove(true);
			return;
		}
		setLoading(true);
		await callUpdateProductInCart(_id, op);
		setLoading(false);
	};

	const handleRemove = async (showMsg = true) => {
		setLoading(true);
		try {
			const { data: { cart } } = await deleteProductInCart(_id, token);
			if (showMsg) showToast("Item removed from cart", "success");
			cartDispatch({
				type: "SET_CART_ITEMS",
				payload: { cartItems: cart, error: null, loading: false },
			});
		} catch {
			showToast("Failed to remove item. Please try again.", "error");
		} finally {
			setLoading(false);
		}
	};

	const handleMoveToWishlist = async () => {
		setLoading(true);
		try {
			const {
				data: { cart, wishlist, message },
			} = await moveCartItemToWishlist(_id, token);
			cartDispatch({
				type: "SET_CART_ITEMS",
				payload: { cartItems: cart, error: null, loading: false },
			});
			wishListDispatch({
				type: "ADD_TO_WISHLIST",
				payload: { wishListItems: wishlist, error: null, loading: false },
			});
			showToast(message || "Moved to wishlist", "success");
		} catch (err) {
			showToast(
				err?.response?.data?.message || "Failed to move to wishlist.",
				"error"
			);
			setLoading(false);
		}
	};

	return (
		<article
			className={`group flex flex-col overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-card transition-all duration-200 hover:border-surface-300 hover:shadow-cardHover sm:flex-row min-w-0 ${
				loading ? "opacity-70" : ""
			}`}
		>
			<Link
				to={`/products/${_id}`}
				className="relative h-48 w-full shrink-0 overflow-hidden bg-surface-100 sm:h-auto sm:w-32 md:w-36"
			>
				<img
					src={coverImg}
					alt={title}
					className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
				/>
				{bookType && (
					<div className="absolute left-2 top-2">
						<Badge variant="default">{bookType}</Badge>
					</div>
				)}
			</Link>

			<div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-5">
				<div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
					<div className="min-w-0">
						<Link
							to={`/products/${_id}`}
							className="line-clamp-2 text-base font-semibold text-surface-900 hover:underline"
						>
							{title}
						</Link>
						<p className="mt-0.5 text-sm text-surface-500">{author}</p>
						{genres?.length > 0 && (
							<p className="mt-1 text-2xs text-surface-400">
								{genres.slice(0, 2).join(" · ")}
							</p>
						)}
						{!inStock && (
							<p className="mt-1 text-xs font-medium text-error">Out of stock</p>
						)}
					</div>

					<div className="shrink-0 sm:text-right">
						<p className="text-base font-semibold text-surface-900">
							₹ {localeLineTotal}
						</p>
						<div className="flex items-center gap-1.5 sm:justify-end">
							{discountPercent > 0 && (
								<>
									<span className="text-xs text-surface-400 line-through">
										₹ {localeLineOriginalTotal}
									</span>
									<span className="rounded bg-emerald-50 px-1.5 py-0.5 text-2xs font-medium text-success">
										{discountPercent}% off
									</span>
								</>
							)}
						</div>
						{qty > 1 && (
							<p className="mt-0.5 text-2xs text-surface-400">
								₹ {localeSellingPrice} each
							</p>
						)}
					</div>
				</div>

				<div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-surface-100 pt-3">
					<div
						className="flex items-center rounded-xl border border-surface-200 bg-surface-50"
						role="group"
						aria-label={`Quantity controls for ${title}`}
					>
						<button
							type="button"
							aria-label="Decrease quantity"
							className="flex h-9 w-9 items-center justify-center rounded-l-xl text-surface-700 transition-colors hover:bg-surface-100 disabled:opacity-40"
							disabled={loading}
							onClick={() => handleQty("decrement")}
						>
							−
						</button>
						<span className="flex h-9 w-11 items-center justify-center border-x border-surface-200 bg-white text-sm font-semibold text-surface-900">
							{qty}
						</span>
						<button
							type="button"
							aria-label="Increase quantity"
							className="flex h-9 w-9 items-center justify-center rounded-r-xl text-surface-700 transition-colors hover:bg-surface-100 disabled:opacity-40"
							disabled={loading || qty >= 99}
							onClick={() => handleQty("increment")}
						>
							+
						</button>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						<Button
							variant="secondary"
							size="sm"
							disabled={loading}
							onClick={handleMoveToWishlist}
						>
							<FavoriteBorder style={{ fontSize: 16 }} className="mr-1.5" />
							Save for later
						</Button>
						<Button
							variant="ghost"
							size="sm"
							disabled={loading}
							onClick={() => handleRemove(true)}
							className="text-surface-500 hover:text-error"
							aria-label={`Remove ${title} from cart`}
						>
							<DeleteOutline style={{ fontSize: 16 }} className="mr-1" />
							Remove
						</Button>
					</div>
				</div>
			</div>
		</article>
	);
};

export { CartListItem };
