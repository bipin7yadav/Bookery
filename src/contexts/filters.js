import { createContext, useContext, useEffect, useReducer } from "react";

export const initialFilterState = {
	sortBy: "",
	genres: {
		Fiction: false,
		"Non-Fiction": false,
		Romance: false,
		Classics: false,
		Fantasy: false,
		Mystery: false,
		Thriller: false,
	},
	ratingsMoreThan: 0,
	price: 1000,
	bookType: {
		Paperback: false,
		Hardcover: false,
	},
	searchText: "",
};

const filterReducer = (prevFilterState, { filterType, filterPayload }) => {
	switch (filterType) {
		case "FILTER_BY_GENRE":
			return {
				...prevFilterState,
				genres: {
					...prevFilterState.genres,
					[filterPayload]: !prevFilterState.genres[filterPayload],
				},
			};
		case "FILTER_BY_BOOK_TYPE":
			return {
				...prevFilterState,
				bookType: {
					...prevFilterState.bookType,
					[filterPayload]: !prevFilterState.bookType[filterPayload],
				},
			};
		case "FILTER_BY_RATINGS":
			return { ...prevFilterState, ratingsMoreThan: filterPayload };
		case "FILTER_BY_PRICE":
			return { ...prevFilterState, price: filterPayload };
		case "SORT_BY":
			return { ...prevFilterState, sortBy: filterPayload };
		case "SET_CATEGORIES":
			return {
				...prevFilterState,
				genres: { ...prevFilterState.genres, [filterPayload]: true },
			};
		case "CLEAR_FILTERS":
			return { ...initialFilterState };
		case "SET_SEARCH_TEXT":
			return { ...prevFilterState, searchText: filterPayload };
		default:
			return prevFilterState;
	}
};

const FilterContext = createContext(initialFilterState);
const { Provider } = FilterContext;

export const FilterProvider = ({ children }) => {
	const [filterState, filterDispatch] = useReducer(
		filterReducer,
		initialFilterState
	);

	useEffect(() => {
		const onLogout = () => filterDispatch({ filterType: "CLEAR_FILTERS" });
		window.addEventListener("booknook:logout", onLogout);
		return () => window.removeEventListener("booknook:logout", onLogout);
	}, []);

	return (
		<Provider value={{ filterState, filterDispatch }}>{children}</Provider>
	);
};

export const useFilter = () => useContext(FilterContext);
