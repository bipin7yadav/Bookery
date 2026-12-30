/**
 * Formats an INR currency amount cleanly (e.g. 1299 -> "₹ 1,299").
 * Uses decimals only when the amount is non-integer.
 */
export const formatPrice = (amount) => {
	const value = Number(amount) || 0;
	const hasDecimals = Math.abs(value % 1) > 0.001;
	return `₹ ${value.toLocaleString("en-IN", {
		minimumFractionDigits: hasDecimals ? 2 : 0,
		maximumFractionDigits: hasDecimals ? 2 : 0,
	})}`;
};
