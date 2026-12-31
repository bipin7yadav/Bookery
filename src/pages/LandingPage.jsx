import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AutoAwesome } from "@mui/icons-material";
import { BookCard } from "components/BookCard";
import { Header } from "components/Header";
import { useAuth } from "contexts/auth";
import { useProduct } from "contexts/products";
import { getPersonalizedPicks } from "services/ai";
import { getRecentlyViewed } from "utils/format";
import { useDocumentTitle } from "hooks";
import { Button, ProductGridSkeleton, Skeleton } from "components/ui";

const LandingPage = () => {
	const {
		products = [],
		productsMessages: { loading: productLoading, error: productError } = {},
		categories = [],
		categoriesMessages: { loading, error } = {},
	} = useProduct();
	const { authState: { isAuth } = {} } = useAuth();
	const [forYou, setForYou] = useState({ picks: [], basedOn: "" });
	const { setDocumentTitle } = useDocumentTitle();

	useEffect(() => {
		setDocumentTitle("Booknook | Home");
	}, [setDocumentTitle]);

	useEffect(() => {
		if (!isAuth) {
			setForYou({ picks: [], basedOn: "" });
			return;
		}
		getPersonalizedPicks(4)
			.then(({ data }) => {
				if (Array.isArray(data?.picks)) {
					setForYou({ picks: data.picks, basedOn: data.basedOn || "" });
				}
			})
			.catch(() => {});
	}, [isAuth]);

	const recentlyViewedBooks = useMemo(() => {
		if (!products.length) return [];
		const byId = new Map(products.map((p) => [p._id, p]));
		return getRecentlyViewed()
			.map((id) => byId.get(id))
			.filter(Boolean)
			.slice(0, 4);
	}, [products]);

	const sampleProducts = products.slice(0, 4);

	return (
		<>
			<Header />
			<main className="page-section">
				<div className="page-container">
					<section id="categories">
						<h2 className="text-center text-xl font-semibold text-surface-900 sm:text-2xl">
							Popular Genres
						</h2>
						<p className="mt-2 text-center text-sm text-surface-600 px-2">
							Explore curated shelves across every mood and genre.
						</p>
						<div className="mt-6 sm:mt-8">
							{loading ? (
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
									{Array.from({ length: 6 }).map((_, i) => (
										<Skeleton key={i} className="aspect-[4/3] w-full rounded-2xl" />
									))}
								</div>
							) : error ? (
								<p className="text-center text-error">{error}</p>
							) : (
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
									{categories.map(({ categoryImage, categoryName, _id }, idx) => (
										<Link
											to="/products"
											state={categoryName}
											key={_id}
											style={{ animationDelay: `${idx * 45}ms` }}
											className="group block overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-surface-300 hover:shadow-cardHover animate-fade-in-up"
										>
											<div className="relative aspect-[4/3] overflow-hidden bg-surface-100">
												<img
													src={categoryImage}
													alt={categoryName}
													loading="lazy"
													className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
												/>
												{categoryName === "Non-Fiction" && (
													<span className="absolute right-3 top-3 rounded-lg bg-surface-900 px-2.5 py-1 text-2xs font-medium text-white">
														Hot Sale
													</span>
												)}
											</div>
											<div className="flex items-center justify-between p-4 sm:p-5">
												<h3 className="font-semibold text-surface-900">
													{categoryName}
												</h3>
												<i className="fas fa-arrow-right text-xs text-surface-400 transition-transform group-hover:translate-x-1 group-hover:text-surface-700" />
											</div>
										</Link>
									))}
								</div>
							)}
						</div>
						<div className="mt-8 flex justify-center">
							<Button as={Link} to="/products" size="md">
								Discover more genres
								<i className="fas fa-chevron-right ml-1 text-sm" />
							</Button>
						</div>
					</section>

					<section className="mt-14 sm:mt-20" id="top-picks">
						<h2 className="text-center text-xl font-semibold text-surface-900 sm:text-2xl">
							Top Picks
						</h2>
						<p className="mt-2 text-center text-sm text-surface-600 px-2">
							Reader favorites loved across our bookstore.
						</p>
						<div className="mt-6 sm:mt-8">
							{productLoading ? (
								<ProductGridSkeleton count={4} className="lg:grid-cols-4" />
							) : productError ? (
								<p className="text-center text-error">{productError}</p>
							) : (
								<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
									{sampleProducts.map((book, idx) => (
										<BookCard
											key={book._id}
											book={book}
											variant="compact"
											style={{ animationDelay: `${idx * 50}ms` }}
											className="animate-fade-in-up"
										/>
									))}
								</div>
							)}
						</div>
						<div className="mt-8 flex justify-center">
							<Button as={Link} to="/products" size="md">
								Discover more books
								<i className="fas fa-chevron-right ml-1 text-sm" />
							</Button>
						</div>
					</section>

					{isAuth && forYou.picks.length > 0 && (
						<section className="mt-14 sm:mt-20" id="picked-for-you">
							<div className="flex flex-col items-center">
								<div className="flex items-center gap-2">
									<AutoAwesome fontSize="small" className="text-surface-700" />
									<h2 className="text-center text-xl font-semibold text-surface-900 sm:text-2xl">
										Picked for You
									</h2>
								</div>
								<p className="mt-2 text-center text-sm text-surface-600 px-2">
									Recommended based on {forYou.basedOn || "your activity"}.
								</p>
							</div>
							<div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
								{forYou.picks.map(({ book, reason }, idx) => (
									<BookCard
										key={book._id}
										book={book}
										variant="compact"
										subtitle={reason}
										style={{ animationDelay: `${idx * 50}ms` }}
										className="animate-fade-in-up"
									/>
								))}
							</div>
						</section>
					)}

					{recentlyViewedBooks.length > 0 && (
						<section className="mt-14 sm:mt-20" id="recently-viewed">
							<h2 className="text-center text-xl font-semibold text-surface-900 sm:text-2xl">
								Recently Viewed
							</h2>
							<p className="mt-2 text-center text-sm text-surface-600 px-2">
								Pick up right where you left off.
							</p>
							<div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
								{recentlyViewedBooks.map((book) => (
									<BookCard key={book._id} book={book} variant="compact" />
								))}
							</div>
						</section>
					)}
				</div>
			</main>
		</>
	);
};

export { LandingPage };
