import React from "react";
import { Link } from "react-router-dom";

const badgeVariants = {
	default: "bg-surface-200 text-surface-700",
	primary: "bg-surface-800 text-white",
	success: "bg-success/15 text-success",
	error: "bg-error/15 text-error",
};

export const Badge = ({ children, variant = "default", className = "" }) => (
	<span
		className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-2xs font-medium ${badgeVariants[variant]} ${className}`}
	>
		{children}
	</span>
);

const buttonVariants = {
	primary:
		"bg-surface-800 text-white hover:bg-surface-700 shadow-soft active:scale-[0.98]",
	secondary:
		"bg-surface-100 text-surface-800 hover:bg-surface-200 border border-surface-200",
	outline:
		"bg-transparent border-2 border-surface-300 text-surface-700 hover:bg-surface-50 hover:border-surface-400",
	ghost:
		"bg-transparent text-surface-600 hover:bg-surface-100 hover:text-surface-800",
	link: "bg-transparent text-surface-600 hover:text-surface-900 underline-offset-4 hover:underline",
};

const buttonSizes = {
	sm: "px-3 py-1.5 text-sm rounded-lg",
	md: "px-4 py-2.5 text-sm rounded-xl",
	lg: "px-6 py-3 text-base rounded-xl",
	icon: "p-2.5 rounded-xl",
	"icon-sm": "p-2 rounded-lg",
};

export const Button = ({
	children,
	variant = "primary",
	size = "md",
	className = "",
	disabled,
	fullWidth,
	as: Component = "button",
	...props
}) => {
	const base =
		"inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none";
	const classes = [
		base,
		buttonVariants[variant] || buttonVariants.primary,
		buttonSizes[size] || buttonSizes.md,
		fullWidth && "w-full",
		className,
	]
		.filter(Boolean)
		.join(" ");

	return (
		<Component className={classes} disabled={disabled} {...props}>
			{children}
		</Component>
	);
};

export const Card = ({
	children,
	className = "",
	padding = "default",
	hover,
	...props
}) => {
	const paddingClass =
		padding === "none" ? "p-0" : padding === "sm" ? "p-4" : "p-5 sm:p-6";
	return (
		<div
			className={`rounded-2xl border border-surface-200 bg-white shadow-card transition-all duration-200 ${paddingClass} ${hover ? "hover:shadow-cardHover hover:border-surface-300" : ""} ${className}`}
			{...props}
		>
			{children}
		</div>
	);
};

export const CardHeader = ({ children, className = "" }) => (
	<div className={`mb-4 ${className}`}>{children}</div>
);

export const CardBody = ({ children, className = "" }) => (
	<div className={className}>{children}</div>
);

export const CardFooter = ({ children, className = "" }) => (
	<div className={`mt-4 pt-4 border-t border-surface-100 ${className}`}>
		{children}
	</div>
);

const inputBase =
	"w-full rounded-xl border border-surface-200 bg-white px-4 py-2.5 text-sm text-surface-800 placeholder-surface-400 transition-colors duration-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 focus:outline-none disabled:bg-surface-100 disabled:cursor-not-allowed";

export const Input = ({
	label,
	error,
	className = "",
	id,
	type = "text",
	...props
}) => {
	const inputId = id || props.name;
	return (
		<div className="flex flex-col gap-1.5">
			{label && (
				<label htmlFor={inputId} className="text-sm font-medium text-surface-700">
					{label}
				</label>
			)}
			<input
				id={inputId}
				type={type}
				className={`${inputBase} ${error ? "border-error focus:border-error focus:ring-error/20" : ""} ${className}`}
				{...props}
			/>
			{error && <span className="text-2xs text-error">{error}</span>}
		</div>
	);
};

export const EmptyState = ({
	title,
	description,
	actionLabel = "Continue shopping",
	actionTo = "/products",
	image,
	className = "",
}) => (
	<div
		className={`flex flex-col items-center justify-center rounded-2xl border border-surface-200 bg-surface-50/50 py-16 px-6 text-center ${className}`}
	>
		{image && (
			<img
				src={image}
				alt=""
				className="mx-auto mb-6 h-40 w-auto object-contain opacity-80"
			/>
		)}
		<h3 className="text-lg font-semibold text-surface-800">{title}</h3>
		{description && (
			<p className="mt-2 max-w-sm text-sm text-surface-600">{description}</p>
		)}
		<Button as={Link} to={actionTo} className="mt-6" size="md">
			{actionLabel}
		</Button>
	</div>
);

export const LoadingSpinner = ({ className = "", size = "md" }) => {
	const sizeClass =
		size === "sm" ? "h-8 w-8" : size === "lg" ? "h-16 w-16" : "h-12 w-12";
	return (
		<div
			className={`flex flex-col items-center justify-center gap-4 ${className}`}
			role="status"
			aria-label="Loading"
		>
			<div
				className={`animate-spin rounded-full border-2 border-surface-200 border-t-surface-600 ${sizeClass}`}
			/>
			<span className="text-sm text-surface-500">Loading...</span>
		</div>
	);
};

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
