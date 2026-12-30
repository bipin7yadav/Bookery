import React from "react";

export const Skeleton = ({ className = "" }) => (
	<div className={`skeleton ${className}`} aria-hidden="true" />
);

export const ProductCardSkeleton = () => (
	<div className="overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-card">
		<Skeleton className="aspect-[3/4] w-full rounded-none" />
		<div className="space-y-2.5 p-4">
			<Skeleton className="h-3 w-1/3" />
			<Skeleton className="h-4 w-5/6" />
			<Skeleton className="h-3 w-1/2" />
			<Skeleton className="mt-3 h-5 w-1/3" />
			<Skeleton className="mt-2 h-9 w-full rounded-xl" />
		</div>
	</div>
);

export const ProductGridSkeleton = ({ count = 8, className = "" }) => (
	<div
		className={`grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 ${className}`}
	>
		{Array.from({ length: count }).map((_, i) => (
			<ProductCardSkeleton key={i} />
		))}
	</div>
);

export const CartItemSkeleton = () => (
	<div className="flex flex-col overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-card sm:flex-row">
		<Skeleton className="h-44 w-full shrink-0 rounded-none sm:h-40 sm:w-32" />
		<div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
			<div className="space-y-2">
				<Skeleton className="h-5 w-2/3" />
				<Skeleton className="h-3 w-1/3" />
				<Skeleton className="h-4 w-1/4" />
			</div>
			<div className="mt-4 flex gap-3">
				<Skeleton className="h-9 w-28 rounded-xl" />
				<Skeleton className="h-9 w-28 rounded-xl" />
			</div>
		</div>
	</div>
);
