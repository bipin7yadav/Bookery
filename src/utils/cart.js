export const getSellingPrice = (price, discount) =>
	Math.round(price - (discount / 100) * price);

export const getCartItemsTotal = (cartItems, sumType) => {
	switch (sumType) {
		case "TOTAL_SELLING_PRICE":
			return cartItems.reduce(
				(previousCartItemsTotal, { originalPrice, discountPercent, qty }) =>
					(getSellingPrice(originalPrice, discountPercent) +
						previousCartItemsTotal) *
					qty,
				0
			);
		case "TOTAL_COST_PRICE":
			return cartItems.reduce(
				(previousCartItemsTotal, { originalPrice, qty }) =>
					(previousCartItemsTotal + originalPrice) * qty,
				0
			);
		case "TOTAL_DISCOUNT_PRICE":
			return cartItems.reduce(
				(previousCartItemsTotal, { discountPrice, qty }) =>
					(previousCartItemsTotal + discountPrice) * qty,
				0
			);
		case "TOTAL_ITEMS":
		default:
			return cartItems.reduce(
				(previousCartItemsQuantity, { qty }) =>
					previousCartItemsQuantity + qty,
				0
			);
	}
};

export const getCartItemsData = (cartItems) => {
	let cartItemsTotalPrice = getCartItemsTotal(cartItems, "TOTAL_SELLING_PRICE");
	const cartItemsTotalOriginalPrice = getCartItemsTotal(
		cartItems,
		"TOTAL_COST_PRICE"
	);
	const cartItemsTotalSavingPrice = getCartItemsTotal(
		cartItems,
		"TOTAL_DISCOUNT_PRICE"
	);
	const numCartItemsTotal = getCartItemsTotal(cartItems, "TOTAL_ITEMS");

	let deliveryChargesApplicable = false;
	if (cartItemsTotalPrice < 500) {
		cartItemsTotalPrice += 49;
		deliveryChargesApplicable = true;
	}

	return {
		cartItemsTotalPrice,
		cartItemsTotalSavingPrice,
		cartItemsTotalOriginalPrice,
		deliveryChargesApplicable,
		numCartItemsTotal,
	};
};
