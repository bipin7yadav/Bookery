import { createContext, useContext, useEffect, useReducer } from "react";
import { getAllAddresses } from "services/user";
import { useAuth } from "./auth";

const addressReducer = (prevAddressState, { type, payload }) => {
	switch (type) {
		case "SET_ADDRESSES":
			return { ...prevAddressState, addresses: payload.addresses };
		case "SET_ADDRESS_LOADER_ERROR":
			return {
				...prevAddressState,
				addressLoading: payload.loading,
				addressError: payload.error,
			};
		case "SET_ADDRESS_MODAL_VISIBILITY":
			return {
				...prevAddressState,
				addressFormModalVisibility: payload.modalVisibility,
				addressToEdit: payload.addressToEdit,
			};
		default:
			return { ...prevAddressState };
	}
};

const initialAddressState = {
	addresses: [],
	addressLoading: true,
	addressError: null,
	addressFormModalVisibility: false,
	addressToEdit: null,
};

const AddressContext = createContext(initialAddressState);
const { Provider } = AddressContext;

export const AddressProvider = ({ children }) => {
	const {
		authState: { isAuth, token },
	} = useAuth();
	const [addressState, addressDispatch] = useReducer(
		addressReducer,
		initialAddressState
	);

	useEffect(() => {
		if (!isAuth) {
			addressDispatch({ type: "SET_ADDRESSES", payload: { addresses: [] } });
			addressDispatch({
				type: "SET_ADDRESS_LOADER_ERROR",
				payload: { loading: false, error: null },
			});
			addressDispatch({
				type: "SET_ADDRESS_MODAL_VISIBILITY",
				payload: { modalVisibility: false, addressToEdit: null },
			});
			return;
		}

		const fetchAddresses = async () => {
			try {
				const {
					data: { address },
				} = await getAllAddresses(token);
				addressDispatch({
					type: "SET_ADDRESSES",
					payload: { addresses: address || [] },
				});
				addressDispatch({
					type: "SET_ADDRESS_LOADER_ERROR",
					payload: { loading: false, error: null },
				});
			} catch (error) {
				addressDispatch({
					type: "SET_ADDRESS_LOADER_ERROR",
					payload: { loading: false, error },
				});
			}
		};

		fetchAddresses();
	}, [isAuth, token]);

	return (
		<Provider value={{ ...addressState, addressDispatch }}>
			{children}
		</Provider>
	);
};

export const useAddress = () => useContext(AddressContext);
