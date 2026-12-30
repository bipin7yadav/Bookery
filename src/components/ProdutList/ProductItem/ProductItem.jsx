import React from "react";
import { BookCard } from "components/BookCard/BookCard";

const ProductItem = ({ book, onQuickView, style }) => (
	<BookCard
		book={book}
		variant="full"
		onQuickView={onQuickView}
		style={style}
		className="animate-fade-in-up"
	/>
);

export { ProductItem };
