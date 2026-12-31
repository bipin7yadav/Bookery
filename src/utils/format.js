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

const STORAGE_KEY = "booknook-recently-viewed";
const MAX_ITEMS = 6;

export const getRecentlyViewed = () => {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		const parsed = raw ? JSON.parse(raw) : [];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
};

export const addRecentlyViewed = (productId) => {
	if (!productId) return;
	try {
		const current = getRecentlyViewed().filter((id) => id !== productId);
		const next = [productId, ...current].slice(0, MAX_ITEMS);
		localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
	} catch {
		// Ignore storage quota errors
	}
};
