import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { v4 as uuid } from "uuid";
import { useAddress } from "contexts/address";
import { useAuth } from "contexts/auth";
import { useCart } from "contexts/cart";
import { useOrders } from "contexts/orders";
import { clearCartItems } from "services/user";
import { postNewOrder } from "services/catalog";
import { AddressItem } from "pages/Profile";
import booknookIcon from "assets/images/bookery-icon.png";
import { useDocumentTitle, useToast } from "hooks";
import { Button } from "components/ui";

const AddressList = () => {
	const { addresses, addressDispatch } = useAddress();
	const { cartDispatch, cartState: { checkoutData } } = useCart();
	const [selected, setSelected] = useState(checkoutData?.address ? { ...checkoutData.address } : null);

	useEffect(() => {
		if (!checkoutData?.address && addresses?.length) {
			const first = { ...addresses[0] };
			cartDispatch({ type: "SET_CHECKOUT_ADDRESS", payload: { address: first } });
			setSelected(first);
		}
	}, [addresses?.length]);

	const handleSelect = (address) => {
		setSelected({ ...address });
		cartDispatch({ type: "SET_CHECKOUT_ADDRESS", payload: { address } });
	};

	const handleAddNew = (e) => {
		e.stopPropagation();
		addressDispatch({ type: "SET_ADDRESS_MODAL_VISIBILITY", payload: { modalVisibility: true, addressToEdit: null } });
	};

	return (
		<div className="rounded-2xl border border-surface-200 bg-white p-6 shadow-card">
			<h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-surface-700">
				Select shipping address
			</h3>
			{addresses?.length ? (
				<ul className="space-y-3">
					{addresses.map((address) => (
						<label
							key={address._id}
							className={`flex cursor-pointer gap-3 rounded-xl border-2 p-4 transition-colors ${
								selected?._id === address._id
									? "border-surface-800 bg-surface-50"
									: "border-surface-200 hover:border-surface-300"
							}`}
						>
							<input
								type="radio"
								name="address"
								checked={selected?._id === address._id}
								onChange={() => handleSelect(address)}
								className="mt-1 h-4 w-4 text-surface-800"
							/>
							<AddressItem address={address} page="checkout" />
						</label>
					))}
				</ul>
			) : (
				<p className="text-sm text-surface-500">No addresses saved.</p>
			)}
			<Button variant="secondary" size="md" className="mt-6" onClick={handleAddNew}>
				Add new address
			</Button>
		</div>
	);
};

const RAZORPAY_URL = "https://checkout.razorpay.com/v1/checkout.js";

const loadScript = (src) =>
	new Promise((resolve, reject) => {
		const script = document.createElement("script");
		script.src = src;
		script.onload = () => resolve(true);
		script.onerror = () => reject(new Error("Failed to load script"));
		document.body.appendChild(script);
	});

const CheckoutSummary = () => {
	const { cartState: { checkoutData, selectedCoupon }, cartDispatch } = useCart();
	const navigate = useNavigate();
	const { authState: { token, user } } = useAuth();
	const { ordersDispatch } = useOrders();
	const { showToast } = useToast();
	const [loading, setLoading] = useState(false);

	const placeOrder = async (order) => {
		let orderId = uuid().split("-").slice(0, 3).join("-");
		setLoading(true);
		try {
			const { data: { orders } } = await postNewOrder(token, { ...order, orderId, selectedCoupon });
			ordersDispatch({ type: "SET_ORDERS", payload: { orders } });
			showToast("Order placed successfully!", "success");
			const { data: { cart } } = await clearCartItems(token);
			cartDispatch({ type: "INIT_CART_ITEMS", payload: { cartItems: cart, loading: false, error: null } });
			navigate(`/order-summary/${orderId}`);
		} catch {
			setLoading(false);
			showToast("Failed to place order. Please try again.", "error");
		}
	};

	const handleRazorpay = async () => {
		try {
			await loadScript(RAZORPAY_URL);
		} catch {
			showToast("Could not load payment. Try again.", "error");
			return;
		}
		const options = {
			key: process.env.REACT_APP_RAZORPAY_KEY,
			amount: (checkoutData?.price ?? 0) * 100,
			currency: "INR",
			name: "Booknook",
			description: "Thank you for shopping!",
			image: booknookIcon,
			handler: (response) => {
				placeOrder({
					razorpayPaymentId: response.razorpay_payment_id,
					...checkoutData,
				});
			},
			prefill: {
				name: checkoutData?.address?.name,
				email: user?.email,
				contact: checkoutData?.address?.phoneNumber,
			},
			theme: { color: "#0f172a" },
		};
		const rzp = new window.Razorpay(options);
		rzp.open();
	};

	return (
		<section className="rounded-2xl border border-surface-200 bg-white p-6 shadow-card">
			<h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-surface-700">
				Order Details
			</h3>
			<div className="mb-6 space-y-2 border-b border-surface-100 pb-4">
				{checkoutData?.items?.map((item) => (
					<div key={item.id} className="flex justify-between gap-3 text-sm">
						<span className="min-w-0 text-surface-700">{item.title}</span>
						<span className="shrink-0 text-surface-500">Qty: {item.qty}</span>
					</div>
				))}
			</div>
			<div className="mb-6 flex justify-between border-b border-surface-100 pb-4 text-sm">
				<span className="text-surface-600">Total</span>
				<span className="font-semibold">₹ {checkoutData?.price}</span>
			</div>
			<h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-surface-700">
				Delivery
			</h3>
			{checkoutData?.address ? (
				<div className="mb-6 rounded-xl bg-surface-50 p-4 text-sm text-surface-700">
					<p className="font-medium">{checkoutData.address.name}</p>
					<p>{checkoutData.address.addressLine}</p>
					<p>{checkoutData.address.city}, {checkoutData.address.state} - {checkoutData.address.pincode}</p>
					<p>{checkoutData.address.phoneNumber}</p>
				</div>
			) : (
				<p className="mb-6 text-sm text-surface-500">No address selected.</p>
			)}
			<Button
				variant="primary"
				size="lg"
				fullWidth
				disabled={!checkoutData?.address || loading}
				onClick={handleRazorpay}
			>
				Place Order
			</Button>
		</section>
	);
};

const Checkout = () => {
	const { cartState: { checkoutData } } = useCart();
	const navigate = useNavigate();
	const { setDocumentTitle } = useDocumentTitle();

	useEffect(() => {
		setDocumentTitle("Booknook | Checkout");
		if (!checkoutData) navigate("/products");
	}, [checkoutData, navigate, setDocumentTitle]);

	if (!checkoutData) return null;

	return (
		<main className="main-content page-section">
			<div className="page-container">
				<h1 className="mb-6 text-center text-xl font-semibold text-surface-900 sm:mb-8 sm:text-2xl">
					Checkout
				</h1>
				<div className="mx-auto grid w-full max-w-6xl gap-6 min-w-0 lg:grid-cols-2 lg:gap-8">
					<div className="min-w-0">
						<AddressList />
					</div>
					<div className="min-w-0">
						<CheckoutSummary />
					</div>
				</div>
			</div>
		</main>
	);
};

export { Checkout };
