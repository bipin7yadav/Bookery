import { useEffect, useRef } from "react";

const useOutsideClick = (ref, handler) => {
	const handlerRef = useRef(handler);
	handlerRef.current = handler;

	useEffect(() => {
		const handleOutsideClick = (event) => {
			if (!ref || !ref.current) return;
			if (ref.current === event.target || ref.current.contains(event.target)) {
				return;
			}
			handlerRef.current();
		};

		document.addEventListener("click", handleOutsideClick);
		return () => document.removeEventListener("click", handleOutsideClick);
	}, [ref]);
};

export { useOutsideClick };
