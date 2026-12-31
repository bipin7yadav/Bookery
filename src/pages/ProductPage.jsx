import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AutoAwesome, ShoppingCart } from "@mui/icons-material";
import { useProduct } from "contexts/products";
import { BookCard } from "components/BookCard";
import { addRecentlyViewed, formatPrice, getRecentlyViewed } from "utils/format";
import { getSellingPrice } from "utils/cart";
import { getProductItem } from "services/catalog";
import { getProductInsights, getSimilarProducts } from "services/ai";
import { useBookActions, useDocumentTitle, useToast } from "hooks";
import { Button, Badge, Skeleton } from "components/ui";

const ProductPageItem = () => {
	const { productId } = useParams();
	const {
		products = [],
		productItem,
		productItemMessages: { loading, error },
		productDispatch,
	} = useProduct();
	const { showToast } = useToast();
	const navigate = useNavigate();
	const { setDocumentTitle } = useDocumentTitle();

	const [insights, setInsights] = useState(null);
	const [insightsLoading, setInsightsLoading] = useState(false);
	const [similarBooks, setSimilarBooks] = useState([]);

	const { inCart, inWishlist, busy, addToCart, toggleWishlist } = useBookActions(
		productItem,
		`/products/${productId}`
	);

	useEffect(() => {
		setDocumentTitle("Booknook | Product");
		setInsights(null);
		setSimilarBooks([]);
		setInsightsLoading(true);
		productDispatch({
			type: "SET_PRODUCT_ITEM_MESSAGES",
			payload: { productItemMessages: { loading: true, error: null } },
		});

		getProductItem(productId)
			.then(({ data: { product } }) => {
				productDispatch({
					type: "SET_PRODUCT_ITEM",
					payload: { productItem: product, productItemMessages: { loading: false, error: null } },
				});
				if (product?._id) {
					addRecentlyViewed(product._id);
					setDocumentTitle(`Booknook | ${product.title}`);
				}
			})
			.catch(() => {
				showToast("Could not load product.", "error");
				productDispatch({
					type: "SET_PRODUCT_ITEM_MESSAGES",
					payload: { productItemMessages: { loading: false, error: "Could not load product." } },
				});
			});

		getProductInsights(productId)
			.then(({ data }) => {
				if (data?.insights) setInsights(data.insights);
			})
			.catch(() => {})
			.finally(() => setInsightsLoading(false));

		getSimilarProducts(productId, 4)
			.then(({ data: { products: similar } }) => {
				if (Array.isArray(similar)) setSimilarBooks(similar);
			})
			.catch(() => {});
	}, [productId]);

	const recentlyViewedBooks = useMemo(() => {
		if (!products.length) return [];
		const byId = new Map(products.map((p) => [p._id, p]));
		return getRecentlyViewed()
			.filter((id) => id !== productId)
			.map((id) => byId.get(id))
			.filter(Boolean)
			.slice(0, 4);
	}, [products, productId]);

	if (loading || (!productItem && !error)) {
		return (
			<main className="main-content page-section">
				<div className="page-container mx-auto max-w-5xl">
					<div className="flex flex-col gap-8 lg:flex-row lg:gap-12">
						<Skeleton className="mx-auto aspect-[3/4] w-full max-w-sm rounded-2xl lg:mx-0 lg:w-2/5" />
						<div className="flex-1 space-y-4">
							<Skeleton className="h-6 w-24 rounded-full" />
							<Skeleton className="h-9 w-3/4" />
							<Skeleton className="h-5 w-1/3" />
							<Skeleton className="mt-4 h-7 w-1/2" />
							<Skeleton className="mt-6 h-24 w-full" />
							<Skeleton className="mt-6 h-12 w-48 rounded-xl" />
						</div>
					</div>
				</div>
			</main>
		);
	}

	if (error) {
		return (
			<main className="main-content page-section flex min-h-[50vh] flex-col items-center justify-center gap-4">
				<p className="text-error">{error}</p>
				<Button onClick={() => navigate("/products")}>Back to Shop</Button>
			</main>
		);
	}

	const {
		author,
		bookType,
		coverImg,
		discountPercent,
		genres,
		description,
		originalPrice,
		title,
		totalRatings,
		totalStars,
		inStock,
		pageCount,
		publishedYear,
	} = productItem;

	const sellingPrice = getSellingPrice(originalPrice, discountPercent);
	const outOfStock = !inStock;

	return (
		<main className="main-content page-section pb-28 lg:pb-16">
			<div className="page-container">
				<div className="mx-auto w-full max-w-5xl min-w-0 animate-fade-in">
					<div className="flex flex-col gap-6 sm:gap-8 lg:flex-row lg:gap-12">
						<div className="mx-auto w-full max-w-sm shrink-0 lg:mx-0 lg:w-2/5 lg:max-w-none">
							<div className="relative overflow-hidden rounded-2xl border border-surface-200 bg-surface-100 shadow-soft">
								<img
									src={coverImg}
									alt={title}
									className="aspect-[3/4] w-full object-cover"
								/>
							</div>
						</div>

						<div className="min-w-0 flex-1">
							<div className="mb-3 flex flex-wrap items-center gap-3">
								{bookType && <Badge variant="default">{bookType}</Badge>}
								{publishedYear && (
									<span className="text-xs text-surface-500">{publishedYear}</span>
								)}
								{pageCount && (
									<span className="text-xs text-surface-500">· {pageCount} pages</span>
								)}
								<button
									type="button"
									className={`ml-auto flex h-10 w-10 items-center justify-center rounded-xl border border-surface-200 bg-white shadow-soft transition-colors hover:bg-surface-50 ${
										inWishlist ? "text-rose-500" : "text-surface-600"
									}`}
									onClick={toggleWishlist}
									disabled={busy || outOfStock}
									aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
								>
									<i className={`fa-${inWishlist ? "solid" : "regular"} fa-heart`} />
								</button>
							</div>

							<h1 className="break-words text-xl font-semibold tracking-tight text-surface-900 sm:text-2xl lg:text-3xl">
								{title}
							</h1>
							<p className="mt-1.5 text-surface-600">{author}</p>

							<div className="mt-5 flex flex-wrap items-center gap-4">
								<div className="flex items-baseline gap-2">
									<p className="text-2xl font-semibold text-surface-900">
										{formatPrice(sellingPrice)}
									</p>
									{discountPercent > 0 && (
										<>
											<p className="text-sm text-surface-400 line-through">
												{formatPrice(originalPrice)}
											</p>
											<Badge variant="success">{discountPercent}% off</Badge>
										</>
									)}
								</div>
								<div className="flex items-center gap-1.5 text-sm text-surface-500">
									<span className="font-medium text-surface-700">{totalStars}</span>
									<i className="fa-solid fa-star text-amber-500" />
									<span>|</span>
									<span>{(totalRatings || 0).toLocaleString("en-IN")} ratings</span>
								</div>
							</div>

							{outOfStock && (
								<p className="mt-3 text-sm font-medium text-error">Out of stock</p>
							)}

							<p className="mt-5 text-sm leading-relaxed text-surface-600">
								{description}
							</p>

							{genres?.length > 0 && (
								<div className="mt-4 flex flex-wrap gap-2">
									{genres.map((g) => (
										<Badge key={g} variant="default">{g}</Badge>
									))}
								</div>
							)}

							<ul className="mt-6 space-y-2 text-sm text-surface-600">
								<li className="flex items-start gap-2">
									<i className="fa-solid fa-truck-fast mt-0.5 text-success" />
									Express Delivery — guaranteed within 24–72 hours
								</li>
								<li className="flex items-start gap-2">
									<i className="fa-solid fa-arrow-rotate-left mt-0.5 text-success" />
									Fair Replacement Policy — easy 10-day returns
								</li>
								<li className="flex items-start gap-2">
									<i className="fa-solid fa-shield-halved mt-0.5 text-success" />
									Secure payments &amp; careful book packaging
								</li>
							</ul>

							<div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
								<Button
									variant={inCart ? "secondary" : "primary"}
									size="lg"
									disabled={busy || outOfStock}
									onClick={addToCart}
									className="hidden lg:inline-flex"
								>
									{outOfStock ? "Out of Stock" : inCart ? "Go to Cart" : "Add to Cart"}
									<ShoppingCart className="ml-2" fontSize="small" />
								</Button>
								<Button
									as={Link}
									to={`/ask-book?book=${encodeURIComponent(title || "")}&author=${encodeURIComponent(author || "")}`}
									variant="outline"
									size="lg"
									className="w-full lg:w-auto"
								>
									<AutoAwesome fontSize="small" className="mr-1.5" />
									Ask AI about this book
								</Button>
							</div>

							<section className="mt-8 rounded-2xl border border-surface-200 bg-surface-50 p-5">
								<div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-surface-700">
									<AutoAwesome fontSize="small" className="text-surface-700" />
									AI Book Brief
								</div>
								{insightsLoading ? (
									<div className="space-y-2">
										<Skeleton className="h-4 w-full" />
										<Skeleton className="h-4 w-5/6" />
									</div>
								) : insights ? (
									<div className="space-y-3 text-sm text-surface-600">
										<p className="leading-relaxed">{insights.summary}</p>
										{insights.bestFor?.length > 0 && (
											<div>
												<p className="mb-1 text-xs font-semibold text-surface-700">
													Best for
												</p>
												<ul className="list-inside list-disc space-y-0.5 text-xs text-surface-600">
													{insights.bestFor.map((item) => (
														<li key={item}>{item}</li>
													))}
												</ul>
											</div>
										)}
										{insights.themes?.length > 0 && (
											<div className="flex flex-wrap gap-1.5">
												{insights.themes.map((theme) => (
													<Badge key={theme} variant="default">{theme}</Badge>
												))}
											</div>
										)}
									</div>
								) : (
									<p className="text-sm text-surface-500">Brief unavailable right now.</p>
								)}
							</section>
						</div>
					</div>

					{similarBooks.length > 0 && (
						<section className="mt-14 sm:mt-16">
							<h2 className="mb-6 text-lg font-semibold text-surface-900 sm:text-xl">
								Readers Also Enjoyed
							</h2>
							<div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-6">
								{similarBooks.map((book) => (
									<BookCard key={book._id} book={book} variant="compact" />
								))}
							</div>
						</section>
					)}

					{recentlyViewedBooks.length > 0 && (
						<section className="mt-14 sm:mt-16">
							<h2 className="mb-6 text-lg font-semibold text-surface-900 sm:text-xl">
								Recently Viewed
							</h2>
							<div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-6">
								{recentlyViewedBooks.map((book) => (
									<BookCard key={book._id} book={book} variant="compact" />
								))}
							</div>
						</section>
					)}
				</div>
			</div>

			{/* Mobile sticky Add-to-Cart bar */}
			<div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-surface-200 bg-white/95 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-large backdrop-blur-sm lg:hidden">
				<div className="min-w-0">
					<p className="truncate text-xs text-surface-500">{title}</p>
					<p className="text-base font-semibold text-surface-900">
						{formatPrice(sellingPrice)}
					</p>
				</div>
				<div className="flex shrink-0 items-center gap-2">
					<Link
						to={`/ask-book?book=${encodeURIComponent(title || "")}&author=${encodeURIComponent(author || "")}`}
						aria-label="Ask AI about this book"
						className="flex h-10 w-10 items-center justify-center rounded-xl border border-surface-200 bg-white text-surface-700 shadow-soft transition-colors hover:bg-surface-50"
					>
						<AutoAwesome fontSize="small" />
					</Link>
					<Button
						variant={inCart ? "secondary" : "primary"}
						size="md"
						disabled={busy || outOfStock}
						onClick={addToCart}
						className="shrink-0"
					>
						{outOfStock ? "Out of Stock" : inCart ? "Go to Cart" : "Add to Cart"}
						<ShoppingCart className="ml-1.5" fontSize="small" />
					</Button>
				</div>
			</div>
		</main>
	);
};

export { ProductPageItem };
