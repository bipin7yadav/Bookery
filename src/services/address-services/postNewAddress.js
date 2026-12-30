import { api } from "../api";

const postNewAddress = (authToken, address) =>
	api.post(
		"/users/addresses",
		{ address },
		{ headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined }
	);

export { postNewAddress };
