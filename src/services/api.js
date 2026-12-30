import axios from "axios";

const api = axios.create({
	baseURL: process.env.REACT_APP_API_URL,
});

api.interceptors.request.use((config) => {
	const token = localStorage.getItem("booknook-token");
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
		if (error?.response?.status === 401 && typeof unauthorizedHandler === "function") {
			unauthorizedHandler(error);
		}
		return Promise.reject(error);
	}
);

export { api };
