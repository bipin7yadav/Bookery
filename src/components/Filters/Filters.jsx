import React from "react";
import {
	GenreFilters,
	BookTypeFilters,
	RatingFilters,
	PriceFilters,
	ClearFilters,
	SortingOptions,
} from "components";

const Filters = ({ handleChangeShowFilterDrawer, showFilterDrawer }) => {
	return (
		<>
			<div
				className={`fixed inset-0 z-40 bg-surface-900/50 transition-opacity lg:hidden ${
					showFilterDrawer ? "visible opacity-100" : "invisible opacity-0 pointer-events-none"
				}`}
				onClick={() => handleChangeShowFilterDrawer(false)}
				aria-hidden={!showFilterDrawer}
			/>
			<aside
				className={`fixed inset-y-0 left-0 z-50 flex w-full max-w-[300px] flex-col overflow-y-auto border-r border-surface-200 bg-white shadow-large transition-transform duration-300 ease-smooth lg:static lg:max-w-[260px] lg:translate-x-0 lg:shadow-none ${
					showFilterDrawer ? "visible translate-x-0" : "invisible -translate-x-full lg:visible"
				}`}
				aria-hidden={false}
			>
				<div className="sticky top-0 z-10 border-b border-surface-100 bg-white p-4">
					<ClearFilters handleChangeShowFilterDrawer={handleChangeShowFilterDrawer} />
				</div>
				<div className="space-y-6 p-4">
					<SortingOptions />
					<GenreFilters />
					<PriceFilters />
					<RatingFilters />
					<BookTypeFilters />
				</div>
			</aside>
		</>
	);
};

export { Filters };
