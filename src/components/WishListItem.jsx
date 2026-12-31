import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Close, ShoppingCart } from "@mui/icons-material";
import { useAuth } from "contexts/auth";
import { useCart } from "contexts/cart";
import { useWishList } from "contexts/wishlist";
import { useToast } from "hooks";
import { getSellingPrice } from "utils/cart";
import { deleteProductInWishList, moveWishlistItemToCart } from "services/user";
import { Badge, Button } from "components/ui";

const WishListItem = ({ wishListItem }) => {
	const [loading, setLoading] = useState(false);
	const {
		_id,
		author,
		title,
		coverImg,
		discountPercent,
		originalPrice,
		bookType,
		totalStars,
		inStock = true,
	} = wishListItem;

	const sellingPrice = getSellingPrice(originalPrice, discountPercent);
	const localeSellingPrice = sellingPrice.toLocaleString("en-IN");
	const localeOriginalPrice = originalPrice.toLocaleString("en-IN");

	const { authState: { token } } = useAuth();
	const { showToast } = useToast();
	const { wishListDispatch } = useWishList();
	const { cartDispatch } = useCart();

	const handleRemove = async () => {
		setLoading(true);
		try {
			const { data: { wishlist } } = await deleteProductInWishList(_id, token);
			wishListDispatch({
				type: "ADD_TO_WISHLIST",
				payload: { wishListItems: wishlist, error: null, loading: false },
			});
			showToast("Removed from wishlist", "success");
		} catch {
			showToast("Failed to remove. Try again.", "error");
			setLoading(false);
		}
	};

	const handleMoveToCart = async () => {
		if (!inStock) return;
		setLoading(true);
		try {
			const {
				data: { cart, wishlist, message },
			} = await moveWishlistItemToCart(_id, token);
			cartDispatch({
				type: "SET_CART_ITEMS",
				payload: { cartItems: cart, error: null, loading: false },
			});
			wishListDispatch({
				type: "ADD_TO_WISHLIST",
				payload: { wishListItems: wishlist, error: null, loading: false },
			});
			showToast(message || "Moved to cart", "success");
		} catch (err) {
			showToast(
				err?.response?.data?.message || "Failed to move to cart.",
				"error"
			);
			setLoading(false);
		}
	};

	return (
		<article
			className={`group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-surface-300 hover:shadow-cardHover ${
				loading ? "opacity-70" : ""
			}`}
		>
			<div className="relative flex flex-1 flex-row sm:flex-col">
				<button
					type="button"
					onClick={handleRemove}
					disabled={loading}
					aria-label={`Remove ${title} from wishlist`}
					className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-surface-500 shadow-soft backdrop-blur-sm transition-colors hover:bg-white hover:text-error"
				>
					<Close style={{ fontSize: 16 }} />
				</button>

				<Link
					to={`/products/${_id}`}
					className="relative w-28 shrink-0 overflow-hidden bg-surface-100 sm:w-full aspect-[3/4]"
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
					{!inStock && (
						<div className="absolute inset-0 flex items-center justify-center bg-surface-900/50">
							<span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-surface-900">
								Out of stock
							</span>
						</div>
					)}
				</Link>

				<Link
					to={`/products/${_id}`}
					className="flex flex-1 flex-col justify-between p-4 pr-10 sm:pr-4"
				>
					<div>
						<h3 className="line-clamp-2 text-sm font-semibold text-surface-900 group-hover:underline">
							{title}
						</h3>
						<p className="mt-0.5 text-xs text-surface-500">{author}</p>
						{typeof totalStars === "number" && (
							<div className="mt-1.5 inline-flex items-center gap-1 rounded bg-surface-100 px-1.5 py-0.5 text-2xs font-medium text-surface-700">
								<span>{totalStars}</span>
								<i className="fa-solid fa-star text-amber-500" />
							</div>
						)}
					</div>
					<div className="mt-3">
						<div className="flex flex-wrap items-baseline gap-2">
							<p className="text-base font-semibold text-surface-900">
								₹ {localeSellingPrice}
							</p>
							{discountPercent > 0 && (
								<>
									<p className="text-xs text-surface-400 line-through">
										₹ {localeOriginalPrice}
									</p>
									<span className="text-2xs font-medium text-success">
										{discountPercent}% off
									</span>
								</>
							)}
						</div>
					</div>
				</Link>
			</div>

			<div className="mt-auto border-t border-surface-100 p-3.5">
				<Button
					variant="primary"
					size="md"
					fullWidth
					className="flex items-center justify-center gap-1.5"
					disabled={loading || !inStock}
					onClick={handleMoveToCart}
				>
					<ShoppingCart style={{ fontSize: 16 }} className="shrink-0" />
					<span className="truncate">{inStock ? "Move to cart" : "Out of stock"}</span>
				</Button>
			</div>
		</article>
	);
};

export { WishListItem };
