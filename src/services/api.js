import axios from "axios";

const api = axios.create({
	baseURL: process.env.REACT_APP_API_URL,
});

// In-memory token so sessions work even when "Remember me" is unchecked
let inMemoryToken = null;

export const setApiAuthToken = (token) => {
	inMemoryToken = token || null;
};

api.interceptors.request.use((config) => {
	const token = inMemoryToken || localStorage.getItem("booknook-token");
	if (token && !config.headers.Authorization && !config.headers.authorization) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
	unauthorizedHandler = handler;
	return () => {
		if (unauthorizedHandler === handler) {
			unauthorizedHandler = null;
		}
	};
};

api.interceptors.response.use(
	(response) => response,
	(error) => {
		const hadAuthHeader = Boolean(
			error?.config?.headers?.Authorization ||
				error?.config?.headers?.authorization
		);
		const isAuthEndpoint = error?.config?.url?.includes("/auth/");

		if (
			error?.response?.status === 401 &&
			hadAuthHeader &&
			!isAuthEndpoint &&
			typeof unauthorizedHandler === "function"
		) {
			unauthorizedHandler(error);
		}
		return Promise.reject(error);
	}
);

export { api };
