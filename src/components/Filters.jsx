import React from "react";
import { Close } from "@mui/icons-material";
import { useFilter } from "contexts/filters";
import { Button } from "components/ui";

const GENRES = [
	"Fiction",
	"Non-Fiction",
	"Romance",
	"Classics",
	"Fantasy",
	"Mystery",
	"Thriller",
];
const BOOK_TYPES = ["Paperback", "Hardcover"];
const RATINGS = [
	{ label: "4 Stars & above", value: 4 },
	{ label: "3 Stars & above", value: 3 },
	{ label: "2 Stars & above", value: 2 },
];
const SORT_OPTIONS = [
	{ label: "Price - High to Low", value: "PRICE_HIGH_TO_LOW" },
	{ label: "Price - Low to High", value: "PRICE_LOW_TO_HIGH" },
];

export const Filters = ({ handleChangeShowFilterDrawer, showFilterDrawer }) => {
	const {
		filterState: { sortBy, genres, price, ratingsMoreThan, bookType },
		filterDispatch,
	} = useFilter();

	return (
		<>
			<div
				className={`fixed inset-0 z-40 bg-surface-900/50 transition-opacity lg:hidden ${
					showFilterDrawer
						? "visible opacity-100"
						: "invisible opacity-0 pointer-events-none"
				}`}
				onClick={() => handleChangeShowFilterDrawer(false)}
				aria-hidden={!showFilterDrawer}
			/>
			<aside
				className={`fixed inset-y-0 left-0 z-50 flex w-full max-w-[300px] flex-col overflow-y-auto border-r border-surface-200 bg-white shadow-large transition-transform duration-300 ease-smooth lg:static lg:max-w-[260px] lg:translate-x-0 lg:shadow-none ${
					showFilterDrawer
						? "visible translate-x-0"
						: "invisible -translate-x-full lg:visible"
				}`}
			>
				<div className="sticky top-0 z-10 border-b border-surface-100 bg-white p-4">
					<div className="flex items-center justify-between">
						<h3 className="text-sm font-semibold uppercase tracking-wider text-surface-700">
							Filters
						</h3>
						<div className="flex items-center gap-2">
							<Button
								variant="ghost"
								size="sm"
								onClick={() => filterDispatch({ filterType: "CLEAR_FILTERS" })}
							>
								Clear
							</Button>
							<Button
								variant="ghost"
								size="icon-sm"
								className="lg:hidden"
								onClick={() => handleChangeShowFilterDrawer(false)}
								aria-label="Close filters"
							>
								<Close fontSize="small" />
							</Button>
						</div>
					</div>
				</div>

				<div className="space-y-6 p-4">
					<div>
						<h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-surface-500">
							Sort By
						</h4>
						<ul className="space-y-1">
							{SORT_OPTIONS.map(({ label, value }) => (
								<li key={value}>
									<label className="flex cursor-pointer items-center gap-3 rounded-lg py-2 px-2 hover:bg-surface-50">
										<input
											type="radio"
											value={value}
											name="product-sort"
											onChange={(e) =>
												filterDispatch({
													filterType: "SORT_BY",
													filterPayload: e.target.value,
												})
											}
											checked={sortBy === value}
											className="h-4 w-4 border-surface-300 text-surface-800 focus:ring-accent-500"
										/>
										<span className="text-sm text-surface-700">{label}</span>
									</label>
								</li>
							))}
						</ul>
					</div>

					<div>
						<h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-surface-500">
							Genre
						</h4>
						<ul className="space-y-1">
							{GENRES.map((name) => (
								<li key={name}>
									<label className="flex cursor-pointer items-center gap-3 rounded-lg py-2 px-2 hover:bg-surface-50">
										<input
											type="checkbox"
											value={name}
											id={`genre-${name}`}
											onChange={(e) =>
												filterDispatch({
													filterType: "FILTER_BY_GENRE",
													filterPayload: e.target.value,
												})
											}
											checked={genres?.[name] ?? false}
											className="h-4 w-4 rounded border-surface-300 text-surface-800 focus:ring-accent-500"
										/>
										<span className="text-sm text-surface-700">{name}</span>
									</label>
								</li>
							))}
						</ul>
					</div>

					<div>
						<h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-surface-500">
							Price
						</h4>
						<div className="space-y-2">
							<label
								htmlFor="product-price-slider"
								className="block text-sm font-medium text-surface-700"
							>
								₹ {price}
							</label>
							<input
								type="range"
								id="product-price-slider"
								min="100"
								max="1000"
								step="50"
								value={price ?? 1000}
								onChange={(e) =>
									filterDispatch({
										filterType: "FILTER_BY_PRICE",
										filterPayload: parseInt(e.target.value, 10),
									})
								}
								className="h-2 w-full appearance-none rounded-full bg-surface-200 accent-surface-800"
							/>
							<div className="flex justify-between text-2xs text-surface-500">
								<span>₹ 100</span>
								<span>₹ 1,000</span>
							</div>
						</div>
					</div>

					<div>
						<h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-surface-500">
							Rating
						</h4>
						<ul className="space-y-1">
							{RATINGS.map(({ label, value }) => (
								<li key={value}>
									<label className="flex cursor-pointer items-center gap-3 rounded-lg py-2 px-2 hover:bg-surface-50">
										<input
											type="radio"
											value={value}
											id={label}
											name="product-ratings"
											onChange={(e) =>
												filterDispatch({
													filterType: "FILTER_BY_RATINGS",
													filterPayload: parseInt(e.target.value, 10),
												})
											}
											checked={ratingsMoreThan === value}
											className="h-4 w-4 border-surface-300 text-surface-800 focus:ring-accent-500"
										/>
										<span className="text-sm text-surface-700">{label}</span>
									</label>
								</li>
							))}
						</ul>
					</div>

					<div>
						<h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-surface-500">
							Book Cover
						</h4>
						<ul className="space-y-1">
							{BOOK_TYPES.map((type) => (
								<li key={type}>
									<label className="flex cursor-pointer items-center gap-3 rounded-lg py-2 px-2 hover:bg-surface-50">
										<input
											type="checkbox"
											value={type}
											id={`cover-${type}`}
											onChange={(e) =>
												filterDispatch({
													filterType: "FILTER_BY_BOOK_TYPE",
													filterPayload: e.target.value,
												})
											}
											checked={bookType?.[type] ?? false}
											className="h-4 w-4 rounded border-surface-300 text-surface-800 focus:ring-accent-500"
										/>
										<span className="text-sm text-surface-700">{type}</span>
									</label>
								</li>
							))}
						</ul>
					</div>
				</div>
			</aside>
		</>
	);
};
