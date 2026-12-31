import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AutoAwesome, DeleteOutline } from "@mui/icons-material";
import { CartList, CartSummary } from "components/Cart";
import { useAuth } from "contexts/auth";
import { useCart } from "contexts/cart";
import { clearCartItems, postToCart } from "services/user";
import { getCartCompanion } from "services/ai";
import { formatPrice } from "utils/format";
import { getCartItemsTotal } from "utils/cart";
import { useDocumentTitle, useToast } from "hooks";
import { CartItemSkeleton, EmptyState, Button, Skeleton } from "components/ui";

const Cart = () => {
	const {
		cartState: { cartItems, loading, error },
		cartDispatch,
	} = useCart();
	const { authState: { token } } = useAuth();
	const { showToast } = useToast();
	const { setDocumentTitle } = useDocumentTitle();
	const [clearing, setClearing] = useState(false);
	const [companions, setCompanions] = useState([]);
	const [addingCompanionId, setAddingCompanionId] = useState(null);

	const totalCount = cartItems?.length
		? getCartItemsTotal(cartItems, "TOTAL_ITEMS")
		: 0;

	useEffect(() => {
		setDocumentTitle(totalCount > 0 ? `Booknook | Cart (${totalCount})` : "Booknook | Cart");
	}, [setDocumentTitle, totalCount]);

	useEffect(() => {
		if (!cartItems?.length) {
			setCompanions([]);
			return;
		}
		getCartCompanion(cartItems)
			.then(({ data }) => {
				if (Array.isArray(data?.suggestions)) setCompanions(data.suggestions);
			})
			.catch(() => {});
	}, [cartItems]);

	const handleAddCompanion = async (book) => {
		setAddingCompanionId(book._id);
		try {
			const { data: { cart } } = await postToCart(book, token);
			cartDispatch({
				type: "SET_CART_ITEMS",
				payload: { cartItems: cart, error: null, loading: false },
			});
			showToast(`Added "${book.title}" to cart`, "success");
		} catch {
			showToast("Could not add book to cart.", "error");
		} finally {
			setAddingCompanionId(null);
		}
	};

	const handleClearCart = async () => {
		if (!cartItems?.length || clearing) return;
		setClearing(true);
		try {
			const {
				data: { cart },
			} = await clearCartItems(token);
			cartDispatch({
				type: "INIT_CART_ITEMS",
				payload: { cartItems: cart, error: null, loading: false },
			});
			showToast("Cart cleared", "success");
		} catch {
			showToast("Could not clear cart. Please try again.", "error");
		} finally {
			setClearing(false);
		}
	};

	if (loading) {
		return (
			<main className="main-content page-section">
				<div className="page-container mx-auto max-w-6xl">
					<Skeleton className="mb-8 h-8 w-40" />
					<div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
						<div className="space-y-4 lg:col-span-2">
							<CartItemSkeleton />
							<CartItemSkeleton />
						</div>
						<Skeleton className="h-72 w-full rounded-2xl" />
					</div>
				</div>
			</main>
		);
	}

	if (error) {
		return (
			<main className="main-content page-section">
				<div className="page-container">
					<p className="py-12 text-center text-error">{error}</p>
					<div className="flex justify-center">
						<Button as={Link} to="/products">
							Shop for books
						</Button>
					</div>
				</div>
			</main>
		);
	}

	return (
		<main className="main-content page-section">
			<div className="page-container">
				<div className="mx-auto mb-6 flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 sm:mb-8">
					<div className="flex items-center gap-3">
						<h1 className="text-xl font-semibold text-surface-900 sm:text-2xl">
							My Cart
						</h1>
						{totalCount > 0 && (
							<span className="rounded-full bg-surface-100 px-3 py-1 text-xs font-semibold text-surface-700">
								{totalCount} {totalCount === 1 ? "item" : "items"}
							</span>
						)}
					</div>
					{cartItems?.length > 0 && (
						<div className="flex items-center gap-2">
							<Button as={Link} to="/wishlist" variant="outline" size="sm">
								View wishlist
							</Button>
							<Button
								variant="ghost"
								size="sm"
								disabled={clearing}
								onClick={handleClearCart}
								className="text-surface-500 hover:text-error"
							>
								<DeleteOutline fontSize="small" className="mr-1" />
								{clearing ? "Clearing..." : "Clear cart"}
							</Button>
						</div>
					)}
				</div>

				{cartItems?.length ? (
					<div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-3 lg:gap-8">
						<div className="min-w-0 space-y-6 lg:col-span-2">
							<CartList />
							{companions.length > 0 && (
								<section className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card">
									<div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-surface-700">
										<AutoAwesome style={{ fontSize: 16 }} />
										Complete Your Stack
									</div>
									<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
										{companions.map(({ book, reason }) => (
											<div
												key={book._id}
												className="flex items-center gap-3 rounded-xl border border-surface-200 p-3"
											>
												<Link
													to={`/products/${book._id}`}
													className="h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-100"
												>
													<img
														src={book.coverImg}
														alt={book.title}
														className="h-full w-full object-cover"
													/>
												</Link>
												<div className="min-w-0 flex-1">
													<Link
														to={`/products/${book._id}`}
														className="line-clamp-1 text-sm font-semibold text-surface-900 hover:underline"
													>
														{book.title}
													</Link>
													<p className="line-clamp-1 text-2xs text-surface-500">{reason}</p>
													<div className="mt-1.5 flex items-center justify-between gap-2">
														<span className="text-sm font-semibold text-surface-900">
															{formatPrice(book.discountPrice)}
														</span>
														<Button
															size="sm"
															variant="secondary"
															disabled={addingCompanionId === book._id}
															onClick={() => handleAddCompanion(book)}
														>
															{addingCompanionId === book._id ? "..." : "Add"}
														</Button>
													</div>
												</div>
											</div>
										))}
									</div>
								</section>
							)}
						</div>
						<div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
							<CartSummary cartItems={cartItems} />
						</div>
					</div>
				) : (
					<EmptyState
						title="Your cart is empty"
						description="Add some books from the shop or move favorites from your wishlist."
						actionLabel="Shop for books"
						actionTo="/products"
					/>
				)}

				{cartItems?.length > 0 && (
					<div className="mt-8 flex justify-center">
						<Button as={Link} to="/products" variant="outline">
							Continue shopping
						</Button>
					</div>
				)}
			</div>
		</main>
	);
};

export { Cart };
