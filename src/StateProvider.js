import { AuthProvider } from "contexts/auth";
import { AddressProvider } from "contexts/address";
import { OrdersProvider } from "contexts/orders";
import { WishListProvider } from "contexts/wishlist";
import { CartProvider } from "contexts/cart";
import { FilterProvider } from "contexts/filters";
import { ProductProvider } from "contexts/products";

export const StateProvider = ({ children }) => (
	<AuthProvider>
		<AddressProvider>
			<OrdersProvider>
				<WishListProvider>
					<CartProvider>
						<FilterProvider>
							<ProductProvider>{children}</ProductProvider>
						</FilterProvider>
					</CartProvider>
				</WishListProvider>
			</OrdersProvider>
		</AddressProvider>
	</AuthProvider>
);
