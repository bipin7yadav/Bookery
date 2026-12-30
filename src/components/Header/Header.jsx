import React from "react";
import { Link } from "react-router-dom";
import { AutoAwesome, LocalShippingOutlined, ReplayOutlined, VerifiedUserOutlined } from "@mui/icons-material";
import libraryImg from "assets/images/library-img.jpg";

const TRUST_ITEMS = [
	{ icon: LocalShippingOutlined, title: "24h Express", subtitle: "Fast doorstep delivery" },
	{ icon: VerifiedUserOutlined, title: "Free over ₹500", subtitle: "No hidden charges" },
	{ icon: ReplayOutlined, title: "10-Day Returns", subtitle: "Easy replacement policy" },
	{ icon: AutoAwesome, title: "AI Book Picks", subtitle: "Matched to your mood" },
];

const Header = () => (
	<>
		<header
			className="relative flex min-h-[54vh] items-center justify-center overflow-hidden bg-surface-900 bg-cover bg-center bg-no-repeat px-4 py-16 sm:min-h-[62vh]"
			style={{ backgroundImage: `url(${libraryImg})` }}
		>
			<div className="absolute inset-0 bg-gradient-to-b from-surface-900/75 via-surface-900/60 to-surface-900/80" />
			<section className="relative z-10 max-w-2xl px-2 text-center animate-fade-in-up">
				<span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
					<AutoAwesome style={{ fontSize: 14 }} />
					AI-Powered Bookstore
				</span>
				<h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
					Find your next favorite book in seconds.
				</h1>
				<p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-surface-200 sm:text-base">
					Curated titles across 7 genres with smart mood search, instant book briefs, and personalized picks.
				</p>
				<div className="mt-7 flex flex-wrap items-center justify-center gap-3">
					<Link
						to="/products"
						className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-base font-medium text-surface-900 shadow-soft transition-all duration-200 ease-smooth hover:bg-surface-100 active:scale-[0.98]"
					>
						Browse Books
						<i className="fas fa-arrow-right text-sm" />
					</Link>
					<button
						type="button"
						className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/10 px-6 py-3 text-base font-medium text-white backdrop-blur-sm transition-all duration-200 ease-smooth hover:bg-white/20 active:scale-[0.98]"
						onClick={() => window.dispatchEvent(new CustomEvent("booknook:open-concierge"))}
					>
						<AutoAwesome style={{ fontSize: 16 }} />
						Ask AI Concierge
					</button>
				</div>
			</section>
		</header>

		<div className="border-b border-surface-200 bg-white">
			<div className="page-container grid grid-cols-2 gap-4 py-5 sm:gap-6 lg:grid-cols-4">
				{TRUST_ITEMS.map(({ icon: Icon, title, subtitle }) => (
					<div key={title} className="flex items-center gap-3">
						<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-100 text-surface-700">
							<Icon fontSize="small" />
						</div>
						<div className="min-w-0">
							<p className="text-sm font-semibold text-surface-900">{title}</p>
							<p className="truncate text-xs text-surface-500">{subtitle}</p>
						</div>
					</div>
				))}
			</div>
		</div>
	</>
);

export { Header };
