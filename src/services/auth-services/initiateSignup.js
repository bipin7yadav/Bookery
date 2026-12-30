import { api } from "../api";

const initiateSignup = ({ firstName, lastName, email, password }) =>
	api.post("/auth/signup", {
		data: {
			firstName,
			lastName,
			email,
			password,
		},
	});

export { initiateSignup };
