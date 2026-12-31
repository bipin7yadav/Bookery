import "./index.css";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Navbar } from "components/Navbar";
import { Footer } from "components/Footer";
import { BookConcierge } from "components/BookConcierge";
import { Button } from "components/ui";
import { Routes } from "routes";
import { useAuth } from "contexts/auth";
import { setUnauthorizedHandler } from "services/api";

function App() {
	const location = useLocation();
	const { logoutUser } = useAuth();
	const navigate = useNavigate();
	const [showScrollTop, setShowScrollTop] = useState(false);
	const hasMobileStickyBar = /^\/products\/[^/]+/.test(location.pathname);

	useEffect(() => {
		return setUnauthorizedHandler(() => {
			logoutUser();
			navigate("/login");
		});
	}, [logoutUser, navigate]);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, [location.pathname]);

	useEffect(() => {
		const onScroll = () => setShowScrollTop(window.scrollY > 300);
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	return (
		<div className="flex min-h-screen flex-col bg-surface-50">
			<Button
				variant="secondary"
				size="icon"
				className={`fixed right-4 z-30 min-h-[44px] min-w-[44px] rounded-full shadow-medium transition-all duration-200 hover:bg-surface-200 sm:right-6 ${
					hasMobileStickyBar
						? "bottom-[calc(6rem+env(safe-area-inset-bottom))] lg:bottom-6"
						: "bottom-6"
				} ${
					showScrollTop
						? "translate-y-0 opacity-100"
						: "pointer-events-none translate-y-3 opacity-0"
				}`}
				onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
				aria-label="Scroll to top"
			>
				<i className="fas fa-arrow-up text-surface-600" />
			</Button>
			<BookConcierge />
			<Navbar />
			<div className="flex flex-1 flex-col">
				<Routes />
			</div>
			<Footer />
		</div>
	);
}

export default App;
