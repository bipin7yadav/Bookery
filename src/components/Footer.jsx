import React from "react";
import { Link } from "react-router-dom";

const FooterSection = ({ title, children, className = "" }) => (
	<section className={`flex flex-col gap-4 ${className}`}>
		{title && (
			<h3 className="text-sm font-semibold uppercase tracking-wider text-surface-500">
				{title}
			</h3>
		)}
		{children}
	</section>
);

const FooterLinks = ({ links }) => (
	<ul className="flex flex-col gap-3">
		{links.map(({ to, label }) => (
			<li key={to}>
				<Link
					to={to}
					className="text-sm text-surface-600 transition-colors duration-200 hover:text-surface-900"
				>
					{label}
				</Link>
			</li>
		))}
	</ul>
);

const SocialLink = ({ href, label, children }) => (
	<a
		href={href}
		target="_blank"
		rel="noopener noreferrer"
		aria-label={label}
		className="flex h-10 w-10 items-center justify-center rounded-xl text-surface-500 transition-all duration-200 hover:bg-surface-100 hover:text-surface-800"
	>
		{children}
	</a>
);

const Footer = () => {
	const currentYear = new Date().getFullYear();

	const quickLinks = [
		{ to: "/profile", label: "Profile" },
		{ to: "/products", label: "Shop" },
		{ to: "/ask-book", label: "Ask AI Studio" },
		{ to: "/cart", label: "My Cart" },
		{ to: "/wishlist", label: "My Wishlist" },
	];

	return (
		<footer
			id="footer"
			className="w-full border-t border-surface-200 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.03)]"
		>
			<div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 sm:gap-12 sm:px-6 sm:py-12 lg:grid-cols-3 lg:gap-16">
				<FooterSection className="items-center text-center lg:items-start lg:text-left">
					<Link
						to="/"
						className="text-xl font-semibold tracking-tight text-surface-900 transition-opacity duration-200 hover:opacity-80"
					>
						Booknook
					</Link>
					<p className="max-w-xs text-sm leading-relaxed text-surface-600">
						One stop shop for all your book needs and moods.
					</p>
				</FooterSection>

				<FooterSection title="Explore" className="items-center lg:items-start">
					<FooterLinks links={quickLinks} />
				</FooterSection>

				<FooterSection title="Visit" className="items-center text-center lg:items-start lg:text-left">
					<address className="not-italic text-sm leading-relaxed text-surface-600">
						Royal Industrial Estate,
						<br />
						Lokhandwala, Andheri(W),
						<br />
						Mumbai, India — 400053
					</address>
					<a
						href="tel:+911234567890"
						className="mt-1 flex items-center gap-2 text-sm text-surface-600 transition-colors duration-200 hover:text-surface-900"
					>
						<i className="fas fa-phone text-surface-400" aria-hidden="true" />
						+91 1234567890
					</a>
				</FooterSection>
			</div>

			<div className="border-t border-surface-200 bg-surface-50/70 px-4 py-6 sm:px-6 sm:py-7">
				<div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center">
					<div className="flex items-center justify-center gap-2">
						<SocialLink href="https://x.com/bipin7yadav" label="Twitter">
							<i className="fab fa-twitter text-lg" />
						</SocialLink>
						<SocialLink href="https://github.com/bipin7yadav" label="GitHub">
							<i className="fab fa-github text-lg" />
						</SocialLink>
						<SocialLink href="https://www.linkedin.com/in/bipin-yadav7/" label="LinkedIn">
							<i className="fab fa-linkedin text-lg" />
						</SocialLink>
						<SocialLink href="mailto:bipinyadav9769@gmail.com" label="Email">
							<i className="fas fa-envelope text-lg" />
						</SocialLink>
					</div>
					<p className="text-xs text-surface-500">
						© {currentYear} Booknook. Built by{" "}
						<a
							href="https://bipinyadav.vercel.app/"
							target="_blank"
							rel="noopener noreferrer"
							className="font-medium text-surface-700 hover:text-surface-900"
						>
							Bipin Yadav
						</a>
					</p>
				</div>
			</div>
		</footer>
	);
};

export { Footer };
