import { api } from "../api";

const editAddress = (authToken, address) =>
	api.post(
		`/users/addresses/${address._id}`,
		{ address },
		{ headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined }
	);

export { editAddress };
