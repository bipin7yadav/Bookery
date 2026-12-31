import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
	CheckCircleOutline,
	DeleteOutline,
	FavoriteBorder,
	LocalShippingOutlined,
} from "@mui/icons-material";
import { useAddress } from "contexts/address";
import { useAuth } from "contexts/auth";
import { useCart } from "contexts/cart";
import { useWishList } from "contexts/wishlist";
import { getCartItemsData, getSellingPrice } from "utils/cart";
import { deleteProductInCart, moveCartItemToWishlist } from "services/user";
import { useOutsideClick, useToast, useUpdateCart } from "hooks";
import { Badge, Button } from "components/ui";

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

const CartList = () => {
	const { cartState: { cartItems } } = useCart();

	return (
		<section className="flex flex-col gap-4">
			{cartItems?.map((cartItem) => (
				<CartListItem cartItem={cartItem} key={cartItem._id} />
			))}
		</section>
	);
};

const CouponOptionsModal = () => {
	const {
		cartDispatch,
		couponOptions,
		cartState: { cartItems, selectedCoupon: previous },
	} = useCart();
	const [selected, setSelected] = useState(previous?.id ?? "");
	const { cartItemsTotalPrice } = getCartItemsData(cartItems);
	const modalRef = useRef(null);

	useOutsideClick(modalRef, () => {
		cartDispatch({ type: "SET_COUPON_OPTIONS_MODAL_VISIBILITY", payload: { modalVisibility: false } });
	});

	const handleApply = () => {
		cartDispatch({ type: "SET_SELECTED_COUPON", payload: { selectedCoupon: selected } });
		cartDispatch({ type: "SET_COUPON_OPTIONS_MODAL_VISIBILITY", payload: { modalVisibility: false } });
	};

	return (
		<div
			ref={modalRef}
			className="my-auto w-full max-w-md rounded-2xl border border-surface-200 bg-white p-4 shadow-large sm:p-6 mx-3"
		>
			<div className="mb-4 flex items-center justify-between">
				<h3 className="text-lg font-semibold text-surface-900">Available Coupons</h3>
				<button
					type="button"
					className="rounded-lg p-2 text-surface-500 hover:bg-surface-100 hover:text-surface-700"
					onClick={() => cartDispatch({ type: "SET_COUPON_OPTIONS_MODAL_VISIBILITY", payload: { modalVisibility: false } })}
					aria-label="Close"
				>
					<i className="fa-solid fa-xmark" />
				</button>
			</div>
			<div className="space-y-2 max-h-60 overflow-y-auto">
				{couponOptions?.map((option) =>
					cartItemsTotalPrice > option.minValue ? (
						<label
							key={option.id}
							htmlFor={`coupon-${option.id}`}
							className="flex cursor-pointer items-center gap-3 rounded-xl border border-surface-200 p-3 hover:bg-surface-50"
						>
							<input
								type="radio"
								name="coupon"
								id={`coupon-${option.id}`}
								value={option.id}
								checked={selected === option.id}
								onChange={(e) => setSelected(Number(e.target.value))}
								className="h-4 w-4 text-surface-800"
							/>
							<span className="text-sm text-surface-700">{option.coupon}</span>
						</label>
					) : null
				)}
			</div>
			<Button variant="primary" size="md" className="mt-6 w-full" onClick={handleApply}>
				Apply
			</Button>
		</div>
	);
};

const CouponOptions = () => {
	const { cartDispatch } = useCart();

	const handleOpenModal = (e) => {
		e.stopPropagation();
		cartDispatch({
			type: "SET_COUPON_OPTIONS_MODAL_VISIBILITY",
			payload: { modalVisibility: true },
		});
	};

	return (
		<div className="mb-4 flex items-center justify-between rounded-xl border border-surface-200 bg-surface-50/50 py-3 px-4">
			<span className="text-sm font-medium text-surface-700">Coupons available</span>
			<Button variant="secondary" size="sm" onClick={handleOpenModal}>
				View Coupons
			</Button>
		</div>
	);
};

const FREE_DELIVERY_THRESHOLD = 500;

const CartSummary = () => {
	const {
		cartState: { cartItems, selectedCoupon },
		cartDispatch,
		couponOptions,
	} = useCart();
	const { addresses } = useAddress();

	const leastCouponValue =
		couponOptions?.reduce(
			(acc, opt) => (opt.minValue < acc ? opt.minValue : acc),
			Number.MAX_VALUE
		) ?? 0;

	const {
		cartItemsTotalPrice,
		cartItemsTotalSavingPrice,
		cartItemsTotalOriginalPrice,
		deliveryChargesApplicable,
		numCartItemsTotal,
	} = getCartItemsData(cartItems);

	const sellingSubtotal = deliveryChargesApplicable
		? Math.max(0, cartItemsTotalPrice - 49)
		: cartItemsTotalPrice;
	const amountLeftForFreeDelivery = Math.max(
		0,
		Math.ceil(FREE_DELIVERY_THRESHOLD - sellingSubtotal)
	);
	const freeDeliveryProgress = Math.min(
		100,
		Math.round((sellingSubtotal / FREE_DELIVERY_THRESHOLD) * 100)
	);

	const deliveryCharges = deliveryChargesApplicable ? "₹ 49" : "FREE";
	const isAnyCouponSelected = selectedCoupon != null;
	const couponDiscountPrice = Math.round(
		((selectedCoupon?.discount ?? 0) / 100) * cartItemsTotalPrice
	);
	const priceAfterCoupon = Math.round(
		cartItemsTotalPrice - (selectedCoupon ? couponDiscountPrice : 0)
	);
	const totalSavings = cartItemsTotalSavingPrice + couponDiscountPrice;

	const handleRemoveCoupon = () => {
		cartDispatch({ type: "SET_SELECTED_COUPON", payload: { selectedCoupon: null } });
	};

	useEffect(() => {
		if (selectedCoupon && cartItemsTotalPrice <= (selectedCoupon?.minValue ?? 0)) {
			handleRemoveCoupon();
		}
	}, [cartItemsTotalPrice]);

	const handleCheckout = () => {
		cartDispatch({
			type: "SET_CHECKOUT_DATA",
			payload: {
				checkoutData: {
					items: [...(cartItems ?? [])],
					price: isAnyCouponSelected ? priceAfterCoupon : cartItemsTotalPrice,
					address: addresses?.length ? { ...addresses[0] } : null,
				},
			},
		});
	};

	return (
		<section className="rounded-2xl border border-surface-200 bg-white p-6 shadow-card">
			{/* Free delivery progress */}
			<div className="mb-5 rounded-xl bg-surface-50 p-3.5">
				<div className="mb-2 flex items-center gap-2 text-xs font-medium text-surface-700">
					{deliveryChargesApplicable ? (
						<>
							<LocalShippingOutlined style={{ fontSize: 16 }} className="text-surface-600" />
							<span>
								Add <strong className="text-surface-900">₹ {amountLeftForFreeDelivery}</strong> more for{" "}
								<strong className="text-success">FREE delivery</strong>
							</span>
						</>
					) : (
						<>
							<CheckCircleOutline style={{ fontSize: 16 }} className="text-success" />
							<span className="text-success">You unlocked FREE delivery!</span>
						</>
					)}
				</div>
				<div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-200">
					<div
						className={`h-full rounded-full transition-all duration-300 ${
							deliveryChargesApplicable ? "bg-surface-700" : "bg-success"
						}`}
						style={{ width: `${freeDeliveryProgress}%` }}
					/>
				</div>
			</div>

			<h3 className="text-sm font-semibold uppercase tracking-wider text-surface-700">
				Price Details
			</h3>
			<p className="mb-4 mt-0.5 text-2xs text-surface-500">
				{numCartItemsTotal} item{numCartItemsTotal !== 1 ? "s" : ""} in your cart
			</p>

			{cartItemsTotalPrice > leastCouponValue && <CouponOptions />}

			<div className="space-y-3 border-t border-surface-100 pt-4">
				<div className="flex justify-between text-sm">
					<span className="text-surface-600">Total MRP</span>
					<span>₹ {cartItemsTotalOriginalPrice.toLocaleString("en-IN")}</span>
				</div>
				<div className="flex justify-between text-sm">
					<span className="text-surface-600">Book discount</span>
					<span className="text-success">
						− ₹ {cartItemsTotalSavingPrice.toLocaleString("en-IN")}
					</span>
				</div>
				<div className="flex justify-between text-sm">
					<span className="text-surface-600">Delivery</span>
					<span className={deliveryChargesApplicable ? "" : "font-medium text-success"}>
						{deliveryCharges}
					</span>
				</div>
				{isAnyCouponSelected && (
					<div className="flex justify-between text-sm">
						<span className="text-surface-600">
							Coupon {selectedCoupon.discount}% off
							<button
								type="button"
								className="ml-2 text-xs font-medium text-accent-600 hover:underline"
								onClick={handleRemoveCoupon}
							>
								Remove
							</button>
						</span>
						<span className="text-success">
							− ₹ {couponDiscountPrice.toLocaleString("en-IN")}
						</span>
					</div>
				)}
			</div>

			<div className="mt-4 flex justify-between border-t border-surface-100 pt-4 text-base font-semibold text-surface-900">
				<span>Total Amount</span>
				<span>₹ {priceAfterCoupon.toLocaleString("en-IN")}</span>
			</div>

			{totalSavings > 0 && (
				<p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-center text-xs font-medium text-success">
					You&apos;re saving ₹ {totalSavings.toLocaleString("en-IN")} on this order!
				</p>
			)}

			<Button
				as={Link}
				to="/checkout"
				variant="primary"
				fullWidth
				size="lg"
				className="mt-5"
				onClick={handleCheckout}
			>
				Proceed to Checkout
			</Button>
		</section>
	);
};

export { CartList, CartListItem, CartSummary, CouponOptionsModal, CouponOptions };
