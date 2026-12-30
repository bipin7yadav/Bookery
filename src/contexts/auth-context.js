import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { setApiAuthToken } from "services/api";

const initialAuthState = {
	user: {},
	isAuth: false,
	token: "",
};

const AuthContext = createContext(initialAuthState);
const { Provider } = AuthContext;

const loadInitialAuthState = () => {
	try {
		const token = localStorage.getItem("booknook-token");
		if (!token) return initialAuthState;
		const rawUser = localStorage.getItem("booknook-user");
		const user = rawUser ? JSON.parse(rawUser) : {};
		return { token, isAuth: true, user: user && typeof user === "object" ? user : {} };
	} catch {
		localStorage.removeItem("booknook-token");
		localStorage.removeItem("booknook-user");
		return initialAuthState;
	}
};

const AuthProvider = ({ children }) => {
	const [authState, setAuthState] = useState(loadInitialAuthState);

	// Keep the shared Axios instance synced (works even when "Remember me" is unchecked)
	useEffect(() => {
		setApiAuthToken(authState?.token || null);
	}, [authState?.token]);

	const logoutUser = useCallback(() => {
		localStorage.removeItem("booknook-token");
		localStorage.removeItem("booknook-user");
		setApiAuthToken(null);
		setAuthState({ ...initialAuthState });
		// Notify sibling/child providers (e.g. FilterProvider) without circular context imports
		window.dispatchEvent(new CustomEvent("booknook:logout"));
	}, []);

	return (
		<Provider value={{ authState, setAuthState, logoutUser }}>
			{children}
		</Provider>
	);
};

const useAuth = () => useContext(AuthContext);

export { useAuth, AuthProvider };
