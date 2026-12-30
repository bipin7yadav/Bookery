import { api } from "../api";

const initiateLogin = (formData) =>
	api.post("/auth/login", {
		data: { ...formData },
	});

export { initiateLogin };
