import React from "react";
import { compose } from "utils/";
import { EmptyState } from "components/ui";
import { ProductItem } from "./ProductItem/ProductItem";

const ProductList = ({ products, onQuickView }) => {
	const sortedFilteredBooks = compose(products || []);

	if (sortedFilteredBooks.length === 0) {
		return (
			<EmptyState
				title="No books match your filters"
				description="Try widening your price range, clearing a genre, or searching another title."
				actionLabel="Back to Home"
				actionTo="/"
			/>
		);
	}

	return (
		<>
			<p className="mb-5 text-sm text-surface-500">
				Showing {sortedFilteredBooks.length} book{sortedFilteredBooks.length !== 1 ? "s" : ""}
			</p>
			<div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
				{sortedFilteredBooks.map((book, idx) => (
					<ProductItem
						book={book}
						key={book._id}
						onQuickView={onQuickView}
						style={{ animationDelay: `${Math.min(idx, 7) * 35}ms` }}
					/>
				))}
			</div>
		</>
	);
};

export { ProductList };
