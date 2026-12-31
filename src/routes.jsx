import { Navigate, Outlet, Route, Routes as RouterRoutes, useLocation } from "react-router-dom";
import { useAuth } from "contexts/auth";
import { NotFound } from "components/NotFound";
import { LandingPage } from "pages/LandingPage";
import { Products } from "pages/Products";
import { ProductPageItem } from "pages/ProductPage";
import { AskBook } from "pages/AskBook";
import { Login, Signup } from "pages/Auth";
import { Cart } from "pages/Cart";
import { WishList } from "pages/WishList";
import { Checkout } from "pages/Checkout";
import { Orders } from "pages/Orders";
import { OrderSummary } from "pages/OrderSummary";
import { Address, Profile, ProfileDetails } from "pages/Profile";

const ProtectedRoutes = () => {
	const {
		authState: { isAuth },
	} = useAuth();
	const location = useLocation();

	return isAuth ? (
		<Outlet />
	) : (
		<Navigate to="/login" replace state={{ from: location?.pathname }} />
	);
};

export const Routes = () => (
	<RouterRoutes>
		<Route path="/products" element={<Products />} />
		<Route path="/products/:productId" element={<ProductPageItem />} />
		<Route path="/ask-book" element={<AskBook />} />
		<Route path="/signup" element={<Signup />} />
		<Route path="/login" element={<Login />} />
		<Route path="*" element={<NotFound />} />
		<Route path="/" element={<LandingPage />} />
		<Route path="/" element={<ProtectedRoutes />}>
			<Route path="/cart" element={<Cart />} />
			<Route path="/checkout" element={<Checkout />} />
			<Route path="/wishlist" element={<WishList />} />
			<Route path="/profile" element={<Profile />}>
				<Route path="" element={<ProfileDetails />} />
				<Route path="address" element={<Address />} />
				<Route path="orders" element={<Orders />} />
			</Route>
			<Route path="/order-summary/:orderId" element={<OrderSummary />} />
		</Route>
	</RouterRoutes>
);
