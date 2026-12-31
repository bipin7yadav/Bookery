import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Close } from "@mui/icons-material";
import { useProduct } from "contexts/products";
import { useFilter } from "contexts/filters";
import { Filters } from "components/Filters";
import { ProductList } from "components/ProductList";
import { QuickViewModal } from "components/QuickViewModal";
import { useDocumentTitle, useMedia } from "hooks";
import { ProductGridSkeleton } from "components/ui";

const Products = () => {
	const {
		products,
		productsMessages: { error, loading },
	} = useProduct();
	const location = useLocation();
	const { filterState, filterDispatch } = useFilter();
	const [showFilterDrawer, setShowFilterDrawer] = useState(false);
	const [quickViewBook, setQuickViewBook] = useState(null);
	const isDesktop = useMedia("(min-width: 1024px)");

	const { setDocumentTitle } = useDocumentTitle();

	useEffect(() => {
		setDocumentTitle("Booknook | Products");
	}, [setDocumentTitle]);

	useEffect(() => {
		const categoryName = location?.state;
		if (categoryName) {
			filterDispatch({
				filterType: "SET_CATEGORIES",
				filterPayload: categoryName,
			});
		}
	}, [location?.state, filterDispatch]);

	useEffect(() => {
		if (isDesktop && showFilterDrawer) {
			document.body.style.overflowY = "";
			setShowFilterDrawer(false);
		} else if (!isDesktop && showFilterDrawer) {
			document.body.style.overflowY = "hidden";
		} else {
			document.body.style.overflowY = "";
		}
		return () => {
			document.body.style.overflowY = "";
		};
	}, [showFilterDrawer, isDesktop]);

	// Build active filter chips for quick removal
	const chips = [];
	if (filterState.searchText?.trim()) {
		chips.push({
			key: "search",
			label: `Search: "${filterState.searchText.trim()}"`,
			onRemove: () => filterDispatch({ filterType: "SET_SEARCH_TEXT", filterPayload: "" }),
		});
	}
	Object.entries(filterState.genres || {}).forEach(([genre, active]) => {
		if (active) {
			chips.push({
				key: `genre-${genre}`,
				label: genre,
				onRemove: () => filterDispatch({ filterType: "FILTER_BY_GENRE", filterPayload: genre }),
			});
		}
	});
	Object.entries(filterState.bookType || {}).forEach(([type, active]) => {
		if (active) {
			chips.push({
				key: `type-${type}`,
				label: type,
				onRemove: () => filterDispatch({ filterType: "FILTER_BY_BOOK_TYPE", filterPayload: type }),
			});
		}
	});
	if (filterState.ratingsMoreThan > 0) {
		chips.push({
			key: "rating",
			label: `${filterState.ratingsMoreThan}★ & above`,
			onRemove: () => filterDispatch({ filterType: "FILTER_BY_RATINGS", filterPayload: 0 }),
		});
	}
	if (filterState.price < 1000) {
		chips.push({
			key: "price",
			label: `Under ₹${filterState.price}`,
			onRemove: () => filterDispatch({ filterType: "FILTER_BY_PRICE", filterPayload: 1000 }),
		});
	}

	return (
		<main className="main-content page-section">
			<div className="page-container">
				{loading ? (
					<div className="space-y-6">
						<div className="h-7 w-40 skeleton rounded-lg" />
						<ProductGridSkeleton count={8} />
					</div>
				) : error ? (
					<p className="py-12 text-center text-error">{error}</p>
				) : (
					<div className="flex flex-col gap-8 lg:flex-row">
						<Filters
							handleChangeShowFilterDrawer={setShowFilterDrawer}
							showFilterDrawer={showFilterDrawer}
						/>
						<div className="min-w-0 flex-1">
							<div className="mb-4 flex items-center justify-between gap-3">
								<h1 className="text-xl font-semibold text-surface-900 sm:text-2xl">
									Explore Books
								</h1>
								{!isDesktop && (
									<button
										type="button"
										onClick={() => setShowFilterDrawer(true)}
										className="flex h-10 items-center gap-2 rounded-xl border border-surface-200 bg-white px-4 text-sm font-medium text-surface-700 shadow-soft hover:bg-surface-50"
									>
										<i className="fa-solid fa-sliders text-surface-500" />
										Filters
										{chips.length > 0 && (
											<span className="rounded-full bg-surface-900 px-1.5 py-0.5 text-2xs font-semibold text-white">
												{chips.length}
											</span>
										)}
									</button>
								)}
							</div>

							{chips.length > 0 && (
								<div className="mb-5 flex flex-wrap items-center gap-2 animate-fade-in">
									{chips.map((chip) => (
										<button
											key={chip.key}
											type="button"
											onClick={chip.onRemove}
											className="inline-flex items-center gap-1 rounded-full border border-surface-200 bg-white px-3 py-1 text-xs font-medium text-surface-700 shadow-soft transition-colors hover:border-surface-400 hover:bg-surface-50"
										>
											{chip.label}
											<Close style={{ fontSize: 13 }} className="text-surface-400" />
										</button>
									))}
									<button
										type="button"
										onClick={() => filterDispatch({ filterType: "CLEAR_FILTERS" })}
										className="px-2 py-1 text-xs font-semibold text-accent-600 hover:underline"
									>
										Clear all
									</button>
								</div>
							)}

							<ProductList products={products} onQuickView={setQuickViewBook} />
						</div>
					</div>
				)}
			</div>

			<QuickViewModal book={quickViewBook} onClose={() => setQuickViewBook(null)} />
		</main>
	);
};

export { Products };
