import ReactDOM from "react-dom";
import { ToastContainer } from "react-toastify";
import { AddressForm } from "components/AddressForm";
import { CouponOptionsModal } from "components/Cart";
import { useAddress } from "contexts/address";
import { useCart } from "contexts/cart";

export const ToastPortal = () =>
	ReactDOM.createPortal(
		<ToastContainer
			theme="colored"
			position="top-right"
			autoClose={1500}
			hideProgressBar={false}
			newestOnTop={false}
			closeOnClick
			rtl={false}
			pauseOnFocusLoss
			draggable
			pauseOnHover
		/>,
		document.getElementById("toast-container")
	);

export const ModalPortal = () => {
	const { addressFormModalVisibility } = useAddress();
	const {
		cartState: { couponOptionsModalVisibility },
	} = useCart();

	if (!addressFormModalVisibility && !couponOptionsModalVisibility) {
		return null;
	}

	return ReactDOM.createPortal(
		<div className="fixed inset-0 z-[100] flex items-center justify-center bg-surface-900/50 p-3 sm:p-4 backdrop-blur-sm overflow-y-auto">
			{couponOptionsModalVisibility ? <CouponOptionsModal /> : <AddressForm />}
		</div>,
		document.getElementById("modal-container")
	);
};
