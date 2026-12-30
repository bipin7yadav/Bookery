import { createContext, useContext, useEffect, useReducer } from "react";
import { filterReducerFunction, initialFilterState } from "reducers/";

const FilterContext = createContext(initialFilterState);
const { Provider } = FilterContext;

const FilterProvider = ({ children }) => {
	const [filterState, filterDispatch] = useReducer(
		filterReducerFunction,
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

const useFilter = () => useContext(FilterContext);

export { useFilter, FilterProvider };
