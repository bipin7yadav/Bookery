import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AutoAwesome, Close, Send } from "@mui/icons-material";
import { getAiRecommendations } from "services/ai";
import { postToCart } from "services/user";
import { useAuth } from "contexts/auth";
import { useCart } from "contexts/cart";
import { formatPrice } from "utils/format";
import { useToast } from "hooks";
import { Badge, Button, LoadingSpinner } from "components/ui";

const SUGGESTED_PROMPTS = [
	"Cozy mystery under ₹500",
	"Fast-paced psychological thriller",
	"Uplifting fiction for a weekend read",
	"Non-fiction about habits and focus",
];

const BookConcierge = () => {
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [loading, setLoading] = useState(false);
	const [result, setResult] = useState(null);
	const [error, setError] = useState(null);
	const [addingId, setAddingId] = useState(null);

	const { authState: { isAuth, token } } = useAuth();
	const { cartState: { cartItems }, cartDispatch } = useCart();
	const { showToast } = useToast();
	const navigate = useNavigate();
	const location = useLocation();
	const hasMobileStickyBar = /^\/products\/[^/]+/.test(location.pathname);

	useEffect(() => {
		const handleOpen = () => setOpen(true);
		const handleKey = (e) => {
			if (e.key === "Escape") setOpen(false);
		};
		window.addEventListener("booknook:open-concierge", handleOpen);
		document.addEventListener("keydown", handleKey);
		return () => {
			window.removeEventListener("booknook:open-concierge", handleOpen);
			document.removeEventListener("keydown", handleKey);
		};
	}, []);

	const handleSubmit = async (promptText) => {
		const finalQuery = (promptText ?? query).trim();
		if (!finalQuery) return;
		setQuery(finalQuery);
		setLoading(true);
		setError(null);
		try {
			const { data } = await getAiRecommendations({ query: finalQuery });
			setResult(data);
		} catch (err) {
			setError(
				err?.response?.data?.message ||
					"Could not reach the book concierge. Please try again."
			);
		} finally {
			setLoading(false);
		}
	};

	const handleAddToCart = async (book) => {
		if (!isAuth) {
			setOpen(false);
			navigate("/login", { state: { from: `/products/${book._id}` } });
			return;
		}
		if (cartItems?.some((item) => item._id === book._id)) {
			setOpen(false);
			navigate("/cart");
			return;
		}
		setAddingId(book._id);
		try {
			const { data: { cart } } = await postToCart(book, token);
			cartDispatch({
				type: "SET_CART_ITEMS",
				payload: { cartItems: cart, error: null, loading: false },
			});
			showToast("Added to cart", "success");
		} catch {
			showToast("Failed to add to cart.", "error");
		} finally {
			setAddingId(null);
		}
	};

	return (
		<>
			<button
				type="button"
				onClick={() => setOpen(true)}
				aria-label="Open AI Book Concierge"
				className={`fixed right-4 z-40 flex items-center gap-1.5 rounded-full bg-surface-900 px-3.5 py-2.5 text-xs font-medium text-white shadow-large transition-transform hover:scale-105 hover:bg-surface-800 sm:right-6 sm:gap-2 sm:px-4 sm:py-3 sm:text-sm ${
					hasMobileStickyBar
						? "bottom-[calc(9.5rem+env(safe-area-inset-bottom))] lg:bottom-20"
						: "bottom-20"
				}`}
			>
				<AutoAwesome fontSize="small" />
				<span>Ask AI</span>
			</button>

			{open && (
				<div
					className="fixed inset-0 z-50 flex items-end justify-end bg-surface-900/50 animate-fade-in sm:items-center sm:p-4"
					onClick={() => setOpen(false)}
				>
					<div
						className="flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-2xl border border-surface-200 bg-white shadow-large animate-scale-in sm:max-w-lg sm:rounded-2xl"
						onClick={(e) => e.stopPropagation()}
					>
						<div className="flex items-center justify-between border-b border-surface-100 bg-surface-900 px-5 py-4 text-white">
							<div className="flex items-center gap-2">
								<AutoAwesome fontSize="small" />
								<div>
									<h3 className="text-sm font-semibold">AI Book Concierge</h3>
									<p className="text-2xs text-surface-300">
										Describe a mood, topic, or budget
									</p>
								</div>
							</div>
							<button
								type="button"
								onClick={() => setOpen(false)}
								className="rounded-lg p-1.5 text-surface-300 hover:bg-white/10 hover:text-white"
								aria-label="Close AI Book Concierge"
							>
								<Close fontSize="small" />
							</button>
						</div>

						<div className="flex-1 space-y-4 overflow-y-auto p-5">
							{!result && !loading && (
								<div className="space-y-3">
									<p className="text-sm text-surface-600">
										Tell me what you feel like reading and I&apos;ll match real books from our store.
									</p>
									<div className="flex flex-wrap gap-2">
										{SUGGESTED_PROMPTS.map((prompt) => (
											<button
												key={prompt}
												type="button"
												onClick={() => handleSubmit(prompt)}
												className="rounded-full border border-surface-200 bg-surface-50 px-3 py-1.5 text-xs font-medium text-surface-700 transition-colors hover:border-surface-400 hover:bg-surface-100"
											>
												{prompt}
											</button>
										))}
									</div>
								</div>
							)}

							{loading && (
								<div className="flex flex-col items-center gap-2 py-8">
									<LoadingSpinner size="md" />
									<p className="text-xs text-surface-500">Finding the best matches...</p>
								</div>
							)}

							{error && <p className="text-sm text-error">{error}</p>}

							{!loading && result && (
								<div className="space-y-4">
									<div className="rounded-xl bg-surface-50 p-3.5 text-sm text-surface-700">
										<div className="mb-1 flex items-center justify-between gap-2">
											<span className="text-xs font-semibold uppercase tracking-wide text-surface-500">
												{result.mode === "ai" ? "Gemini Pick" : "Smart Catalog Match"}
											</span>
											{result.mode === "ai" && <Badge variant="default">AI</Badge>}
										</div>
										<p>{result.message}</p>
									</div>

									<div className="space-y-3">
										{(result.recommendations || []).map(({ book, reason }) => {
											const inCart = cartItems?.some((item) => item._id === book._id);
											return (
												<div
													key={book._id}
													className="flex gap-3 rounded-xl border border-surface-200 p-3 transition-colors hover:border-surface-300"
												>
													<Link
														to={`/products/${book._id}`}
														onClick={() => setOpen(false)}
														className="h-24 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-100"
													>
														<img
															src={book.coverImg}
															alt={book.title}
															className="h-full w-full object-cover"
														/>
													</Link>
													<div className="flex min-w-0 flex-1 flex-col justify-between">
														<div>
															<Link
																to={`/products/${book._id}`}
																onClick={() => setOpen(false)}
																className="line-clamp-1 text-sm font-semibold text-surface-900 hover:underline"
															>
																{book.title}
															</Link>
															<p className="text-xs text-surface-500">{book.author}</p>
															<p className="mt-1 line-clamp-2 text-xs text-surface-600">
																{reason}
															</p>
														</div>
														<div className="mt-2 flex items-center justify-between gap-2">
															<span className="text-sm font-semibold text-surface-900">
																{formatPrice(book.discountPrice)}
															</span>
															<Button
																size="sm"
																variant={inCart ? "secondary" : "primary"}
																disabled={addingId === book._id}
																onClick={() => handleAddToCart(book)}
															>
																{inCart ? "Go to Cart" : addingId === book._id ? "Adding..." : "Add"}
															</Button>
														</div>
													</div>
												</div>
											);
										})}
									</div>
								</div>
							)}
						</div>

						<div className="border-t border-surface-100 bg-surface-50 px-4 py-2 text-center">
							<Link
								to="/ask-book"
								onClick={() => setOpen(false)}
								className="text-xs font-medium text-surface-700 hover:text-surface-900 hover:underline"
							>
								Ask about any book, compare titles, or build a roadmap →
							</Link>
						</div>
						<form
							onSubmit={(e) => {
								e.preventDefault();
								handleSubmit();
							}}
							className="flex items-center gap-2 border-t border-surface-200 bg-white p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-3"
						>
							<input
								type="text"
								value={query}
								onChange={(e) => setQuery(e.target.value)}
								placeholder="e.g., mystery set on a train under ₹400"
								className="min-w-0 flex-1 rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 text-sm text-surface-900 placeholder-surface-400 focus:border-surface-400 focus:outline-none"
							/>
							<Button type="submit" size="icon" className="shrink-0" disabled={loading || !query.trim()} aria-label="Ask AI">
								<Send fontSize="small" />
							</Button>
						</form>
					</div>
				</div>
			)}
		</>
	);
};

export { BookConcierge };
