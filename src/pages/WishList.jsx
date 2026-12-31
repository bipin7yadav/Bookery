import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart } from "@mui/icons-material";
import { WishListItem } from "components/WishListItem";
import { useAuth } from "contexts/auth";
import { useCart } from "contexts/cart";
import { useWishList } from "contexts/wishlist";
import { moveAllWishlistToCart } from "services/user";
import { useDocumentTitle, useToast } from "hooks";
import { ProductGridSkeleton, EmptyState, Button, Skeleton } from "components/ui";

const WishList = () => {
	const {
		wishListState: { wishListItems, loading, error },
		wishListDispatch,
	} = useWishList();
	const { cartDispatch } = useCart();
	const { authState: { token } } = useAuth();
	const { showToast } = useToast();
	const { setDocumentTitle } = useDocumentTitle();
	const [movingAll, setMovingAll] = useState(false);

	const count = wishListItems?.length || 0;
	const inStockCount = (wishListItems || []).filter((i) => i.inStock !== false).length;

	useEffect(() => {
		setDocumentTitle(count > 0 ? `Booknook | Wishlist (${count})` : "Booknook | Wishlist");
	}, [setDocumentTitle, count]);

	const handleMoveAll = async () => {
		if (!inStockCount || movingAll) return;
		setMovingAll(true);
		try {
			const {
				data: { cart, wishlist, message },
			} = await moveAllWishlistToCart(token);
			cartDispatch({
				type: "SET_CART_ITEMS",
				payload: { cartItems: cart, error: null, loading: false },
			});
			wishListDispatch({
				type: "ADD_TO_WISHLIST",
				payload: { wishListItems: wishlist, error: null, loading: false },
			});
			showToast(message || "Moved all items to cart", "success");
		} catch (err) {
			showToast(
				err?.response?.data?.message || "Could not move items to cart.",
				"error"
			);
		} finally {
			setMovingAll(false);
		}
	};

	if (loading) {
		return (
			<main className="main-content page-section">
				<div className="page-container">
					<Skeleton className="mb-8 h-8 w-44" />
					<ProductGridSkeleton count={4} className="lg:grid-cols-4" />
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
				<div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
					<div className="flex items-center gap-3">
						<h1 className="text-xl font-semibold text-surface-900 sm:text-2xl">
							My Wishlist
						</h1>
						{count > 0 && (
							<span className="rounded-full bg-surface-100 px-3 py-1 text-xs font-semibold text-surface-700">
								{count} {count === 1 ? "book" : "books"}
							</span>
						)}
					</div>
					{inStockCount > 0 && (
						<Button
							variant="primary"
							size="sm"
							disabled={movingAll}
							onClick={handleMoveAll}
						>
							<ShoppingCart style={{ fontSize: 16 }} className="mr-1.5" />
							{movingAll ? "Moving..." : `Move all to cart (${inStockCount})`}
						</Button>
					)}
				</div>

				{count > 0 ? (
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 min-w-0">
						{wishListItems.map((item) => (
							<WishListItem key={item._id} wishListItem={item} />
						))}
					</div>
				) : (
					<EmptyState
						title="Your wishlist is empty"
						description="Save books you like to revisit or move to your cart later."
						actionLabel="Shop for books"
						actionTo="/products"
					/>
				)}

				{count > 0 && (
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

export { WishList };
