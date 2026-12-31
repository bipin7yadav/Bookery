import { useEffect, useState } from "react";

const useMedia = (mediaQuery) => {
	const [mediaQueryMatch, setMediaQueryMatch] = useState(
		() => window.matchMedia(mediaQuery).matches
	);

	useEffect(() => {
		const mediaQueryList = window.matchMedia(mediaQuery);
		const handler = (event) => setMediaQueryMatch(event.matches);

		setMediaQueryMatch(mediaQueryList.matches);
		mediaQueryList.addEventListener("change", handler);
		return () => mediaQueryList.removeEventListener("change", handler);
	}, [mediaQuery]);

	return mediaQueryMatch;
};

export { useMedia };
