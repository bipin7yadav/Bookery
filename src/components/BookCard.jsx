import React, { useState } from "react";
import { Link } from "react-router-dom";
import { VisibilityOutlined } from "@mui/icons-material";
import { useBookActions } from "hooks";
import { formatPrice } from "utils/format";
import { getSellingPrice } from "utils/cart";
import { Badge, Button } from "components/ui";

const BookCard = ({
	book,
	variant = "full",
	subtitle,
	onQuickView,
	className = "",
	style,
}) => {
	const { inCart, inWishlist, busy, addToCart, toggleWishlist } = useBookActions(
		book,
		`/products/${book?._id}`
	);
	const [heartAnim, setHeartAnim] = useState(false);

	if (!book) return null;

	const {
		_id,
		title,
		author,
		coverImg,
		bookType,
		genres = [],
		offers = [],
		originalPrice = 0,
		discountPercent = 0,
		totalStars,
		totalRatings,
		inStock = true,
	} = book;

	const sellingPrice = getSellingPrice(originalPrice, discountPercent);
	const outOfStock = !inStock;
	const isCompact = variant === "compact";

	const badgeLabel =
		bookType === "Hardcover"
			? bookType
			: offers.find((o) => o.isOffer)?.offerText;

	const handleWishlistClick = (e) => {
		setHeartAnim(true);
		toggleWishlist(e);
		setTimeout(() => setHeartAnim(false), 360);
	};

	return (
		<article
			style={style}
			className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-surface-300 hover:shadow-cardHover ${
				outOfStock ? "opacity-75" : ""
			} ${className}`}
		>
			{!isCompact && badgeLabel && (
				<div className="absolute left-2.5 top-2.5 z-10">
					<Badge variant="primary">{badgeLabel}</Badge>
				</div>
			)}

			{!isCompact && (
				<div className="absolute right-2.5 top-2.5 z-10 flex flex-col gap-1.5">
					<button
						type="button"
						onClick={handleWishlistClick}
						disabled={busy || outOfStock}
						aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
						className={`flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 shadow-soft backdrop-blur-sm transition-colors hover:bg-white ${
							inWishlist ? "text-rose-500" : "text-surface-600 hover:text-rose-500"
						}`}
					>
						<i
							className={`fa-${inWishlist ? "solid" : "regular"} fa-heart ${
								heartAnim ? "animate-heart-pop" : ""
							}`}
						/>
					</button>
					{onQuickView && (
						<button
							type="button"
							onClick={(e) => {
								e.preventDefault();
								e.stopPropagation();
								onQuickView(book);
							}}
							aria-label={`Quick view ${title}`}
							className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-surface-600 opacity-100 shadow-soft backdrop-blur-sm transition-all hover:bg-white hover:text-surface-900 sm:opacity-0 sm:group-hover:opacity-100"
						>
							<VisibilityOutlined style={{ fontSize: 18 }} />
						</button>
					)}
				</div>
			)}

			{outOfStock && (
				<div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-white/75">
					<span className="rounded-lg bg-surface-900 px-3 py-1.5 text-2xs font-medium text-white">
						Out of Stock
					</span>
				</div>
			)}

			<Link to={`/products/${_id}`} className="flex flex-1 flex-col">
				<div className="aspect-[3/4] overflow-hidden bg-surface-100">
					<img
						src={coverImg}
						alt={title}
						loading="lazy"
						className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
					/>
				</div>

				<div className={`flex flex-1 flex-col ${isCompact ? "p-3.5 sm:p-4" : "p-4"}`}>
					{!isCompact && typeof totalStars === "number" && (
						<div className="mb-1.5 flex items-center gap-1.5 text-2xs text-surface-500">
							<span className="font-semibold text-surface-700">{totalStars}</span>
							<i className="fa-solid fa-star text-amber-500" />
							{typeof totalRatings === "number" && (
								<>
									<span>·</span>
									<span>{totalRatings.toLocaleString("en-IN")}</span>
								</>
							)}
						</div>
					)}

					<h3
						className={`line-clamp-2 font-semibold text-surface-900 ${
							isCompact ? "text-sm" : "text-sm sm:text-base"
						}`}
					>
						{title}
					</h3>
					<p className="mt-0.5 truncate text-xs text-surface-500">{author}</p>

					{subtitle && (
						<p className="mt-1.5 line-clamp-2 text-2xs text-surface-600">{subtitle}</p>
					)}

					<div className="mt-auto flex items-center justify-between gap-2 pt-3">
						<div className="flex flex-wrap items-baseline gap-1.5">
							<span className="text-sm font-semibold text-surface-900">
								{formatPrice(sellingPrice)}
							</span>
							{discountPercent > 0 && (
								<span className="text-2xs text-surface-400 line-through">
									{formatPrice(originalPrice)}
								</span>
							)}
						</div>
						{!isCompact && discountPercent > 0 && (
							<Badge variant="success">{discountPercent}% off</Badge>
						)}
					</div>

					{!isCompact && genres.length > 0 && (
						<div className="mt-2 flex flex-wrap gap-1">
							{genres.slice(0, 2).map((g) => (
								<Badge key={g} variant="default" className="text-2xs">
									{g}
								</Badge>
							))}
						</div>
					)}
				</div>
			</Link>

			{!isCompact && (
				<div className="border-t border-surface-100 p-3">
					<Button
						variant={inCart ? "secondary" : "primary"}
						size="md"
						fullWidth
						disabled={busy || outOfStock}
						onClick={addToCart}
						className="flex items-center justify-center gap-1.5 whitespace-nowrap px-2"
					>
						<span className="truncate">
							{inCart ? "Go to Cart" : busy ? "Adding..." : "Add to Cart"}
						</span>
						<i className="fa-solid fa-cart-shopping shrink-0 text-xs" />
					</Button>
				</div>
			)}
		</article>
	);
};

export { BookCard };
