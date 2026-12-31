import React, { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { v4 as uuid } from "uuid";
import { useAddress } from "contexts/address";
import { useAuth } from "contexts/auth";
import { deleteAddress } from "services/user";
import { useDocumentTitle, useToast } from "hooks";
import { Button } from "components/ui";

const AddressItem = ({ address, page }) => {
	const { addressDispatch } = useAddress();
	const { showToast } = useToast();
	const { authState: { token } } = useAuth();
	const [loading, setLoading] = useState(false);

	const handleEdit = (e) => {
		e.stopPropagation();
		addressDispatch({
			type: "SET_ADDRESS_MODAL_VISIBILITY",
			payload: { modalVisibility: true, addressToEdit: address._id },
		});
	};

	const handleDelete = async (e) => {
		e.stopPropagation();
		setLoading(true);
		try {
			const { data: { address: list } } = await deleteAddress(token, address._id);
			addressDispatch({ type: "SET_ADDRESSES", payload: { addresses: list } });
			showToast("Address deleted.", "success");
		} catch {
			showToast("Failed to delete address.", "error");
			setLoading(false);
		}
	};

	const isCheckoutOrOrder = page === "checkout" || page === "orderSummary";

	return (
		<div className="rounded-xl border border-surface-200 p-4">
			<p className="font-medium text-surface-900">{address.name}</p>
			<p className="text-sm text-surface-600">{address.addressLine}</p>
			<p className="text-sm text-surface-600">
				{address.city}, {address.state} — {address.pincode}
			</p>
			<p className="text-sm text-surface-600">{address.phoneNumber}</p>
			{!isCheckoutOrOrder && (
				<div className="mt-4 flex gap-2">
					<Button variant="secondary" size="sm" onClick={handleEdit}>
						Edit
					</Button>
					<Button variant="ghost" size="sm" disabled={loading} onClick={handleDelete}>
						Delete
					</Button>
				</div>
			)}
		</div>
	);
};

const Address = () => {
	const { addressDispatch, addresses } = useAddress();

	const handleAdd = (e) => {
		e.stopPropagation();
		addressDispatch({ type: "SET_ADDRESS_MODAL_VISIBILITY", payload: { modalVisibility: true, addressToEdit: null } });
	};

	return (
		<div>
			<div className="mb-6 flex items-center justify-between">
				<h2 className="text-lg font-semibold text-surface-900">My Addresses</h2>
				<Button variant="primary" size="md" onClick={handleAdd}>
					Add new address
				</Button>
			</div>
			{addresses?.length ? (
				<ul className="space-y-4">
					{addresses.map((address) => (
						<AddressItem key={address._id} address={address} />
					))}
				</ul>
			) : (
				<p className="text-surface-500">No addresses saved yet.</p>
			)}
		</div>
	);
};

const ProfileDetails = () => {
	const { authState: { user } } = useAuth();

	return (
		<div className="space-y-4">
			<h2 className="text-lg font-semibold text-surface-900">Profile Details</h2>
			<dl className="space-y-3">
				<div>
					<dt className="text-xs font-medium uppercase tracking-wider text-surface-500">Full Name</dt>
					<dd className="mt-1 text-surface-800">{`${user?.firstName ?? ""} ${user?.lastName ?? ""}`}</dd>
				</div>
				<div>
					<dt className="text-xs font-medium uppercase tracking-wider text-surface-500">Email</dt>
					<dd className="mt-1 text-surface-800">{user?.email ?? ""}</dd>
				</div>
			</dl>
		</div>
	);
};

const tabs = [
	{ _id: uuid(), label: "Profile", to: "/profile" },
	{ _id: uuid(), label: "Address", to: "/profile/address" },
	{ _id: uuid(), label: "Orders", to: "/profile/orders" },
];

const Profile = () => {
	const { setDocumentTitle } = useDocumentTitle();

	useEffect(() => {
		setDocumentTitle("Booknook | Profile");
	}, [setDocumentTitle]);

	return (
		<main className="main-content page-section">
			<div className="page-container max-w-4xl min-w-0">
				<nav className="mb-6 overflow-x-auto border-b border-surface-200 sm:mb-8">
					<ul className="flex min-w-max gap-1">
						{tabs.map((tab) => (
							<li key={tab._id}>
								<NavLink
									end={tab.to === "/profile"}
									to={tab.to}
									className={({ isActive }) =>
										`block whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
											isActive
												? "border-surface-800 text-surface-900"
												: "border-transparent text-surface-600 hover:text-surface-800"
										}`
									}
								>
									{tab.label}
								</NavLink>
							</li>
						))}
					</ul>
				</nav>
				<div className="rounded-2xl border border-surface-200 bg-white p-4 shadow-card sm:p-6 lg:p-8 min-w-0">
					<Outlet />
				</div>
			</div>
		</main>
	);
};

export { AddressItem, Address, ProfileDetails, Profile };
