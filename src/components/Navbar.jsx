import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AutoAwesome, Close, Search } from "@mui/icons-material";
import { useAuth } from "contexts/auth";
import { useCart } from "contexts/cart";
import { useFilter } from "contexts/filters";
import { useWishList } from "contexts/wishlist";
import { getCartItemsTotal } from "utils/cart";
import { useOutsideClick, useToast } from "hooks";
import { semanticSearch } from "services/ai";
import { Button } from "components/ui";

const AccountOptions = () => {
	const { authState, logoutUser } = useAuth();
	const isAuth = authState?.isAuth;
	const { showToast } = useToast();
	const location = useLocation();
	const navigate = useNavigate();
	const [open, setOpen] = useState(false);
	const ref = useRef(null);

	useEffect(() => {
		if (open) setOpen(false);
	}, [location?.pathname]);

	useOutsideClick(ref, () => setOpen(false));

	const handleAuth = () => {
		setOpen(false);
		if (isAuth) {
			logoutUser();
			showToast("Logged out successfully.", "success");
		}
		navigate("/login");
	};

	return (
		<li className="relative flex items-center" ref={ref}>
			<button
				type="button"
				onClick={(e) => {
					e.stopPropagation();
					setOpen((o) => !o);
				}}
				className="flex h-9 w-9 items-center justify-center rounded-xl text-surface-600 transition-colors hover:bg-surface-100 hover:text-surface-800 sm:h-10 sm:w-10"
				aria-label="Account menu"
				aria-expanded={open}
			>
				<i className="fa-solid fa-user text-lg" />
			</button>
			{open && (
				<ul className="absolute right-0 top-full z-50 mt-1 w-48 min-w-[140px] max-w-[calc(100vw-2rem)] rounded-xl border border-surface-200 bg-white py-1 shadow-large animate-fade-in">
					<li className="border-b border-surface-100">
						<Link
							to="/profile"
							className="block px-4 py-3 text-sm font-medium text-surface-700 hover:bg-surface-50"
							onClick={() => setOpen(false)}
						>
							Profile
						</Link>
					</li>
					<li>
						<button
							type="button"
							className="block w-full px-4 py-3 text-left text-sm font-medium text-surface-700 hover:bg-surface-50"
							onClick={handleAuth}
						>
							{isAuth ? "Logout" : "Login"}
						</button>
					</li>
				</ul>
			)}
		</li>
	);
};

const Navbar = () => {
	const { authState } = useAuth();
	const isAuth = authState?.isAuth;
	const navigate = useNavigate();
	const location = useLocation();
	const { wishListState: { wishListItems } = {} } = useWishList();
	const { cartState: { cartItems } = {} } = useCart();
	const { filterState: { searchText } = {}, filterDispatch } = useFilter();
	const drawerRef = useRef(null);
	const [mobileNavOpen, setMobileNavOpen] = useState(false);
	const [searchOpen, setSearchOpen] = useState(false);
	const [smartSearch, setSmartSearch] = useState(false);
	const [smartResults, setSmartResults] = useState([]);
	const [smartLoading, setSmartLoading] = useState(false);
	const [cartBump, setCartBump] = useState(false);
	const searchInputRef = useRef(null);
	const prevCartCountRef = useRef(0);

	useOutsideClick(drawerRef, () => setMobileNavOpen(false));

	const totalCartItems = isAuth && cartItems?.length ? getCartItemsTotal(cartItems, "TOTAL_ITEMS") : 0;
	const totalWishListItems = isAuth && wishListItems?.length ? wishListItems.length : 0;

	// Cmd/Ctrl+K opens search; Esc closes search/drawer
	useEffect(() => {
		const onKeyDown = (e) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setSearchOpen(true);
				setTimeout(() => searchInputRef.current?.focus(), 60);
			} else if (e.key === "Escape") {
				setSearchOpen(false);
				setMobileNavOpen(false);
			}
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, []);

	// Bump cart badge when item count changes
	useEffect(() => {
		if (prevCartCountRef.current !== totalCartItems && totalCartItems > 0) {
			setCartBump(true);
			const timer = setTimeout(() => setCartBump(false), 380);
			prevCartCountRef.current = totalCartItems;
			return () => clearTimeout(timer);
		}
		prevCartCountRef.current = totalCartItems;
		return undefined;
	}, [totalCartItems]);

	const handleSearchSubmit = async (e) => {
		e.preventDefault();
		const q = searchText?.trim();
		if (!q) return;
		if (smartSearch) {
			setSmartLoading(true);
			try {
				const { data } = await semanticSearch(q, 5);
				setSmartResults(data?.products || []);
			} catch {
				setSmartResults([]);
			} finally {
				setSmartLoading(false);
			}
			return;
		}
		if (location.pathname !== "/products") navigate("/products");
		setSearchOpen(false);
	};

	const handleSearchChange = (e) => {
		filterDispatch({ filterType: "SET_SEARCH_TEXT", filterPayload: e.target.value });
		if (!smartSearch && e.target.value?.trim() && location.pathname !== "/products") {
			navigate("/products");
		}
	};

	return (
		<>
			<nav className="sticky top-0 z-40 border-b border-surface-200 bg-white/95 shadow-soft backdrop-blur-sm">
				<div className="page-container flex h-14 min-h-[44px] items-center justify-between gap-1 px-2.5 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
					<div className="flex items-center gap-0.5 sm:gap-1">
						<Button
							variant="ghost"
							size="icon-sm"
							className="h-9 w-9 md:hidden"
							onClick={(e) => {
								e.stopPropagation();
								setMobileNavOpen((o) => !o);
							}}
							aria-label="Menu"
							aria-expanded={mobileNavOpen}
						>
							<i className="fa-solid fa-bars text-lg text-surface-600" />
						</Button>

						<NavLink
							to="/"
							className="text-base font-semibold tracking-tight text-surface-900 transition-opacity hover:opacity-80 sm:text-xl"
						>
							Booknook
						</NavLink>
					</div>

					<ul className="hidden items-center gap-1 md:flex">
						<li>
							<NavLink
								to="/"
								className={({ isActive }) =>
									`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
										isActive ? "text-surface-900 bg-surface-100" : "text-surface-600 hover:bg-surface-50 hover:text-surface-800"
									}`
								}
							>
								Home
							</NavLink>
						</li>
						<li>
							<NavLink
								to="/products"
								className={({ isActive }) =>
									`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
										isActive ? "text-surface-900 bg-surface-100" : "text-surface-600 hover:bg-surface-50 hover:text-surface-800"
									}`
								}
							>
								Shop
							</NavLink>
						</li>
						<li>
							<NavLink
								to="/ask-book"
								className={({ isActive }) =>
									`inline-flex items-center gap-1 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
										isActive ? "text-surface-900 bg-surface-100" : "text-surface-600 hover:bg-surface-50 hover:text-surface-800"
									}`
								}
							>
								<AutoAwesome style={{ fontSize: 15 }} />
								Ask AI
							</NavLink>
						</li>
					</ul>

					<ul className="flex items-center gap-0.5 sm:gap-1">
						<li>
							<Button
								variant="ghost"
								size="icon-sm"
								className="h-9 w-9 sm:h-10 sm:w-10"
								onClick={() => setSearchOpen(true)}
								aria-label="Search"
							>
								<i className="fa-solid fa-magnifying-glass text-surface-600" />
							</Button>
						</li>
						<li className="relative">
							<Link
								to="/cart"
								className="flex h-10 w-10 items-center justify-center rounded-xl text-surface-600 transition-colors hover:bg-surface-100 hover:text-surface-800 active:bg-surface-100 sm:h-11 sm:w-11"
								aria-label="Cart"
							>
								<i className="fa-solid fa-cart-shopping text-lg" />
							</Link>
							{totalCartItems > 0 && (
								<span
									className={`absolute right-0.5 top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-surface-800 px-1.5 text-2xs font-semibold text-white ${
										cartBump ? "animate-cart-bump" : ""
									}`}
								>
									{totalCartItems > 9 ? "9+" : totalCartItems}
								</span>
							)}
						</li>
						<li className="relative">
							<Link
								to="/wishlist"
								className="flex h-10 w-10 items-center justify-center rounded-xl text-surface-600 transition-colors hover:bg-surface-100 hover:text-surface-800 active:bg-surface-100 sm:h-11 sm:w-11"
								aria-label="Wishlist"
							>
								<i className="fa-solid fa-heart text-lg" />
							</Link>
							{totalWishListItems > 0 && (
								<span className="absolute right-0.5 top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-surface-800 px-1.5 text-2xs font-semibold text-white">
									{totalWishListItems > 9 ? "9+" : totalWishListItems}
								</span>
							)}
						</li>
						<AccountOptions />
					</ul>
				</div>
			</nav>

			{/* Mobile drawer — rendered outside <nav> so backdrop-blur doesn't trap fixed positioning */}
			<div
				className={`fixed inset-0 z-50 bg-surface-900/50 transition-opacity md:hidden ${
					mobileNavOpen ? "visible opacity-100" : "invisible opacity-0 pointer-events-none"
				}`}
				onClick={() => setMobileNavOpen(false)}
				aria-hidden={!mobileNavOpen}
			/>
			<div
				ref={drawerRef}
				aria-hidden={!mobileNavOpen}
				className={`fixed left-0 top-0 z-[60] flex h-[100dvh] w-full max-w-[280px] flex-col border-r border-surface-200 bg-white shadow-large transition-transform duration-300 ease-smooth md:hidden ${
					mobileNavOpen ? "visible translate-x-0" : "invisible -translate-x-full"
				}`}
			>
				<div className="flex items-center justify-between border-b border-surface-100 p-4">
					<NavLink to="/" className="text-lg font-semibold text-surface-900" onClick={() => setMobileNavOpen(false)}>
						Booknook
					</NavLink>
					<Button variant="ghost" size="icon-sm" onClick={() => setMobileNavOpen(false)} aria-label="Close menu">
						<i className="fa-solid fa-times" />
					</Button>
				</div>
				<ul className="flex flex-col gap-1 p-4">
					<li>
						<NavLink
							to="/"
							onClick={() => setMobileNavOpen(false)}
							className={({ isActive }) =>
								`block rounded-xl px-4 py-3 text-sm font-medium ${
									isActive ? "bg-surface-100 text-surface-900" : "text-surface-600"
								}`
							}
						>
							Home
						</NavLink>
					</li>
					<li>
						<NavLink
							to="/products"
							onClick={() => setMobileNavOpen(false)}
							className={({ isActive }) =>
								`block rounded-xl px-4 py-3 text-sm font-medium ${
									isActive ? "bg-surface-100 text-surface-900" : "text-surface-600"
								}`
							}
						>
							Shop
						</NavLink>
					</li>
					<li>
						<NavLink
							to="/ask-book"
							onClick={() => setMobileNavOpen(false)}
							className={({ isActive }) =>
								`flex items-center gap-1.5 rounded-xl px-4 py-3 text-sm font-medium ${
									isActive ? "bg-surface-100 text-surface-900" : "text-surface-600"
								}`
							}
						>
							<AutoAwesome style={{ fontSize: 16 }} />
							Ask AI Studio
						</NavLink>
					</li>
				</ul>
			</div>

			{/* Search overlay — rendered outside <nav> as fixed so it spans the viewport cleanly */}
			<div
				aria-hidden={!searchOpen}
				className={`fixed left-0 right-0 top-0 z-[60] flex max-h-[100dvh] min-h-[180px] flex-col items-center justify-start gap-3 overflow-y-auto border-b border-surface-200 bg-surface-900 px-3 pb-5 pt-12 shadow-large sm:justify-center sm:gap-4 sm:px-4 sm:py-6 transition-all duration-300 ${
					searchOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-full opacity-0 pointer-events-none"
				}`}
			>
				<button
					type="button"
					className="absolute right-3 top-3 rounded-lg p-2 text-surface-300 hover:bg-white/10 hover:text-white sm:right-4 sm:top-4"
					onClick={() => setSearchOpen(false)}
					aria-label="Close search"
				>
					<Close />
				</button>
				<p className="px-6 text-center text-sm text-surface-300">What book are you in the mood for today?</p>
				<div className="flex items-center gap-2">
					<button
						type="button"
						onClick={() => {
							setSmartSearch((s) => !s);
							setSmartResults([]);
						}}
						className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
							smartSearch
								? "bg-white text-surface-900"
								: "border border-surface-600 text-surface-300 hover:bg-surface-800"
						}`}
					>
						<AutoAwesome style={{ fontSize: 14 }} />
						AI Mood Search {smartSearch ? "ON" : "OFF"}
					</button>
				</div>
				<form onSubmit={handleSearchSubmit} className="w-full max-w-xl px-1">
					<div className="flex rounded-xl border border-surface-600 bg-surface-800 focus-within:ring-2 focus-within:ring-accent-500">
						<input
							ref={searchInputRef}
							type="search"
							placeholder={
								smartSearch
									? "e.g., cozy mystery set in winter under ₹500..."
									: "Search books by name or author..."
							}
							value={searchText ?? ""}
							onChange={handleSearchChange}
							className="min-w-0 flex-1 rounded-l-xl border-0 bg-transparent px-4 py-3 text-white placeholder-surface-400 focus:outline-none focus:ring-0"
						/>
						<button
							type="submit"
							className="shrink-0 rounded-r-xl px-4 py-3 text-surface-300 hover:bg-surface-700 hover:text-white"
						>
							<Search />
						</button>
					</div>
				</form>
				{smartSearch && smartLoading && (
					<p className="text-xs text-surface-300">Searching semantically...</p>
				)}
				{smartSearch && !smartLoading && smartResults.length > 0 && (
					<div className="grid w-full max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
						{smartResults.map((book) => (
							<Link
								key={book._id}
								to={`/products/${book._id}`}
								onClick={() => setSearchOpen(false)}
								className="flex items-center gap-3 rounded-xl bg-surface-800 p-2.5 text-left transition-colors hover:bg-surface-700"
							>
								<img
									src={book.coverImg}
									alt={book.title}
									className="h-12 w-9 shrink-0 rounded object-cover"
								/>
								<div className="min-w-0">
									<p className="truncate text-xs font-semibold text-white">{book.title}</p>
									<p className="truncate text-2xs text-surface-300">
										{book.author} · ₹{book.discountPrice}
									</p>
								</div>
							</Link>
						))}
					</div>
				)}
			</div>
		</>
	);
};

export { Navbar };
