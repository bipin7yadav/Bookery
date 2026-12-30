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
