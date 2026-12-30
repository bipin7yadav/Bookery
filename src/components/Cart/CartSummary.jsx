import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { CheckCircleOutline, LocalShippingOutlined } from "@mui/icons-material";
import { useCart, useAddress } from "contexts/";
import { CouponOptions } from "pages";
import { getCartItemsData } from "utils/";
import { Button } from "components/ui";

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

export { CartSummary };
