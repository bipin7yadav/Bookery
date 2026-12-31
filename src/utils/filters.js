import { useFilter } from "contexts/filters";
import { getSellingPrice } from "./cart";

export const filterBySearchText = (books, searchText) => {
	if (searchText.trim.length === "") return books;
	return books.filter(
		({ author, title }) =>
			author.toLowerCase().includes(searchText.toLowerCase()) ||
			title.toLowerCase().includes(searchText.toLowerCase())
	);
};

export const filterByGenres = (books, genreFilters) => {
	let filteredBooks = [];

	const areNoGenresSelected = Object.values(genreFilters).every(
		(genreIsChecked) => !genreIsChecked
	);
	if (areNoGenresSelected) return books;

	for (const genre in genreFilters) {
		const isGenreChecked = genreFilters[genre];
		const booksWithGenre = books.filter(({ id, genres: bookGenres }) =>
			isGenreChecked &&
			!filteredBooks.find((filteredBook) => filteredBook.id === id)
				? bookGenres.includes(genre)
				: false
		);
		filteredBooks = [...filteredBooks, ...booksWithGenre];
	}

	return filteredBooks;
};

export const filterByPrice = (genreFilteredBooks, maxPriceValue) =>
	genreFilteredBooks.filter(
		({ originalPrice, discountPercent }) =>
			getSellingPrice(originalPrice, discountPercent) <= maxPriceValue
	);

export const filterByRatings = (priceFilteredBooks, minRatingValue) =>
	priceFilteredBooks.filter(({ totalStars }) => totalStars >= minRatingValue);

export const filterByBookTypes = (ratingFilteredBooks, bookTypeFilters) => {
	let booksFilteredyByBookTypes = [];

	const areNoBookTypesSelected = Object.values(bookTypeFilters).every(
		(bookTypeIsChecked) => !bookTypeIsChecked
	);
	if (areNoBookTypesSelected) return ratingFilteredBooks;

	for (const bookTypeFilter in bookTypeFilters) {
		const isBookTypeSelected = bookTypeFilters[bookTypeFilter];
		const booksWithBookType = ratingFilteredBooks.filter(
			({ id, bookType }) =>
				isBookTypeSelected &&
				!booksFilteredyByBookTypes.find(
					(filteredByBookType) => filteredByBookType.id === id
				)
					? bookType === bookTypeFilter
					: false
		);
		booksFilteredyByBookTypes = [
			...booksFilteredyByBookTypes,
			...booksWithBookType,
		];
	}

	return booksFilteredyByBookTypes;
};

export const sortBooks = (filteredBooks, sortByOption) => {
	switch (sortByOption) {
		case "PRICE_LOW_TO_HIGH":
			return [...filteredBooks].sort((a, b) =>
				getSellingPrice(a.originalPrice, a.discountPercent) -
				getSellingPrice(b.originalPrice, b.discountPercent)
			);
		case "PRICE_HIGH_TO_LOW":
			return [...filteredBooks].sort((a, b) =>
				getSellingPrice(b.originalPrice, b.discountPercent) -
				getSellingPrice(a.originalPrice, a.discountPercent)
			);
		default:
			return filteredBooks;
	}
};

export const compose = (initialBooksList) => {
	const {
		filterState: {
			genres,
			price,
			ratingsMoreThan,
			bookType,
			sortBy,
			searchText,
		},
	} = useFilter();

	const bookFilteredBySearchText = filterBySearchText(initialBooksList, searchText);
	const booksFilteredByGenre = filterByGenres(bookFilteredBySearchText, genres);
	const booksFilteredByPrice = filterByPrice(booksFilteredByGenre, price);
	const booksFilteredByRatings = filterByRatings(booksFilteredByPrice, ratingsMoreThan);
	const booksFilteredByBookTypes = filterByBookTypes(booksFilteredByRatings, bookType);

	return sortBooks(booksFilteredByBookTypes, sortBy);
};
