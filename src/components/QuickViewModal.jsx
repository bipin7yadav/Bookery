import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { Close, ShoppingCart } from "@mui/icons-material";
import { useBookActions } from "hooks";
import { formatPrice } from "utils/format";
import { getSellingPrice } from "utils/cart";
import { Badge, Button } from "components/ui";

const QuickViewModal = ({ book, onClose }) => {
	const { inCart, inWishlist, busy, addToCart, toggleWishlist } = useBookActions(
		book,
		`/products/${book?._id}`
	);

	useEffect(() => {
		if (!book) return undefined;
		const onKey = (e) => {
			if (e.key === "Escape") onClose();
		};
		document.addEventListener("keydown", onKey);
		document.body.style.overflow = "hidden";
		return () => {
			document.removeEventListener("keydown", onKey);
			document.body.style.overflow = "";
		};
	}, [book, onClose]);

	if (!book) return null;

	const sellingPrice = getSellingPrice(book.originalPrice, book.discountPercent);
	const outOfStock = book.inStock === false;

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-surface-900/55 p-4 animate-fade-in"
			onClick={onClose}
			role="dialog"
			aria-modal="true"
			aria-label={`Quick view ${book.title}`}
		>
			<div
				className="relative flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-large animate-scale-in"
				onClick={(e) => e.stopPropagation()}
			>
				<button
					type="button"
					onClick={onClose}
					aria-label="Close quick view"
					className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-surface-600 shadow-soft hover:bg-surface-100 hover:text-surface-900"
				>
					<Close fontSize="small" />
				</button>

				<div className="grid flex-1 grid-cols-1 overflow-y-auto sm:grid-cols-5">
					<div className="h-52 bg-surface-100 sm:col-span-2 sm:h-auto">
						<img
							src={book.coverImg}
							alt={book.title}
							className="h-full w-full object-contain sm:object-cover"
						/>
					</div>

					<div className="flex flex-col justify-between p-5 sm:col-span-3 sm:p-6">
						<div>
							<div className="mb-2 flex flex-wrap items-center gap-2">
								{book.bookType && <Badge variant="default">{book.bookType}</Badge>}
								{typeof book.totalStars === "number" && (
									<span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-surface-700">
										{book.totalStars}
										<i className="fa-solid fa-star text-amber-500" />
									</span>
								)}
							</div>
							<h2 className="pr-6 text-xl font-semibold text-surface-900">
								{book.title}
							</h2>
							<p className="mt-0.5 text-sm text-surface-500">{book.author}</p>

							<div className="mt-4 flex flex-wrap items-baseline gap-2">
								<span className="text-xl font-semibold text-surface-900">
									{formatPrice(sellingPrice)}
								</span>
								{book.discountPercent > 0 && (
									<>
										<span className="text-sm text-surface-400 line-through">
											{formatPrice(book.originalPrice)}
										</span>
										<span className="text-xs font-semibold text-success">
											{book.discountPercent}% off
										</span>
									</>
								)}
							</div>

							<p className="mt-4 line-clamp-4 text-sm leading-relaxed text-surface-600">
								{book.description}
							</p>

							{(book.genres?.length > 0 || book.tags?.length > 0) && (
								<div className="mt-3 flex flex-wrap gap-1.5">
									{[...(book.genres || []), ...(book.tags || [])]
										.slice(0, 4)
										.map((tag) => (
											<Badge key={tag} variant="default" className="text-2xs">
												{tag}
											</Badge>
										))}
								</div>
							)}
						</div>

						<div className="mt-6 space-y-2.5">
							<div className="flex gap-2">
								<Button
									variant={inCart ? "secondary" : "primary"}
									size="md"
									className="flex-1"
									disabled={busy || outOfStock}
									onClick={addToCart}
								>
									<ShoppingCart fontSize="small" className="mr-1.5" />
									{outOfStock ? "Out of Stock" : inCart ? "Go to Cart" : "Add to Cart"}
								</Button>
								<button
									type="button"
									onClick={toggleWishlist}
									disabled={busy || outOfStock}
									aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
									className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-surface-200 transition-colors hover:bg-surface-50 ${
										inWishlist ? "text-rose-500" : "text-surface-600"
									}`}
								>
									<i className={`fa-${inWishlist ? "solid" : "regular"} fa-heart`} />
								</button>
							</div>
							<Button
								as={Link}
								to={`/products/${book._id}`}
								variant="outline"
								size="sm"
								fullWidth
								onClick={onClose}
							>
								View Full Details
							</Button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export { QuickViewModal };
