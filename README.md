# Booknook (Bookery)

An AI-powered full-stack online bookstore built with **React**, **Tailwind CSS**, **Node.js / Express**, and **MongoDB Atlas**. Browse **100 real books** across 7 genres with real cover art, smart mood-based discovery, seamless cart & wishlist management, and checkout.

> **Backend repository:** [Bookery-server](https://github.com/bipin7yadav/Bookery-server)

---

## What It Does

Booknook lets readers discover, evaluate, save, and purchase books effortlessly—combining standard e-commerce workflows with Gemini-powered book discovery:

### Core E-Commerce Features
- **Curated Storefront (`/`):** Modern hero banner with quick CTAs, service trust strip, **Popular Genres** grid (7 genres: Fiction, Non-Fiction, Romance, Classics, Fantasy, Mystery, Thriller), **Top Picks**, **Picked for You** (personalized for logged-in users), and **Recently Viewed** books.
- **Smart Catalog & Filtering (`/products`):** Filter by genre, book type (`Hardcover` / `Paperback`), price range, minimum rating, search text, and sort order. Active filters appear as removable chips with a **Clear all** button and mobile filter drawer.
- **Quick View Modal:** Preview a book's cover, price, rating, tags, and synopsis directly from the catalog grid without leaving the page (`Esc` to close).
- **Rich Product Pages (`/products/:productId`):** Full synopsis, publication year, page count, ratings, discount details, **AI Book Brief**, **Readers Also Enjoyed** similar books, **Recently Viewed** shelf, and a sticky bottom Add-to-Cart bar on mobile.
- **Wishlist (`/wishlist`):** Save favorite books, see ratings and stock status, remove items with one click, atomically **Move to cart**, or **Move all to cart** in one request.
- **Cart & Coupons (`/cart`):** Server-validated pricing and deduplicated quantities, quantity stepper, **FREE delivery progress bar** (`₹500` threshold), savings banner, coupon modal, **Save for later** (atomic move to wishlist), and **Clear cart**.
- **Checkout & Orders (`/checkout`, `/order-summary/:orderId`, `/profile/orders`):** Address selection, Razorpay checkout modal, saved order confirmation, and order history.
- **Authentication & Profile (`/login`, `/signup`, `/profile`):** JWT-based auth (`Bearer` token), guest demo login, protected routes, profile details, and saved address CRUD (`/profile/address`).

### AI & Smart Discovery Features
All AI calls run securely on `Bookery-server` (API keys never touch the browser) with graceful catalog fallbacks:
- **AI Book Concierge (**`Ask AI`** button):** Floating chat drawer where readers describe a mood, topic, or budget (e.g., *"cozy mystery under ₹500"*) and receive friendly picks backed by real database books with direct **Add to Cart**.
- **AI Mood / Semantic Search:** Toggle inside the Navbar search overlay (`Cmd/Ctrl + K`) powered by **Gemini embeddings** (`gemini-embedding-001`, 3072 dims) with optional MongoDB Atlas Vector Search and hybrid fallback.
- **AI Book Brief:** Concise non-spoiler summary, *"Best for"* reader personas, and theme tags on every product page, cached in MongoDB once generated.
- **Readers Also Enjoyed (Similar Books):** Vector-similarity recommendations (with genre/tag/author fallback) on product pages.
- **Picked for You:** Personalized homepage shelf computed from each logged-in user's wishlist, cart, and order history.

### UI/UX & Accessibility
- **Zero-bloat CSS animations:** Smooth card reveals (`fade-in-up`), modal transitions (`scale-in`), wishlist `heart-pop`, navbar `cart-bump`, and skeleton loading placeholders—all respecting `prefers-reduced-motion`.
- **Keyboard shortcuts:** `Cmd/Ctrl + K` opens search; `Esc` closes search, mobile menu, Quick View, and the AI Book Concierge drawer.
- **Responsive design:** Mobile-first layouts, collapsible drawers, and sticky mobile checkout CTA.

---

## Tech Stack

- **Frontend:** React 18, React Router v6, Tailwind CSS, MUI Icons, Axios (shared client with Bearer JWT & `401` handling), React Toastify
- **State Management:** React Context API + `useReducer` (`Auth`, `Product`, `Filter`, `Cart`, `WishList`, `Address`, `Orders`)
- **Backend & DB:** Node.js, Express 4, MongoDB Atlas, Mongoose 6, JWT, `bcryptjs`, `helmet`, `express-rate-limit`
- **AI & Data:** Gemini API (`gemini-2.5-flash` & `gemini-embedding-001`), Open Library cover art, Unsplash genre banners
- **Payments:** Razorpay Checkout

---

## Folder Structure (Frontend)

```text
Bookery/
├── public/                 # Static assets, manifest, favicons
├── netlify.toml            # SPA routing fallback for Netlify
├── tailwind.config.js      # Custom palette, shadows, animations
└── src/
    ├── App.jsx             # App shell, Navbar, Footer, BookConcierge, 401 handler
    ├── StateProvider.js    # Nested Context providers
    ├── routes/             # WebsiteRoutes & ProtectedRoutes
    ├── pages/              # HomePage, Products, ProductPage, Cart, WishList, Checkout, Orders, OrderSummary, Profile, Auth
    ├── components/         # BookCard, QuickViewModal, BookConcierge, Navbar, Header, Footer, Filters, Cart, WishList, ui/
    ├── contexts/           # Auth, Product, Filter, Cart, WishList, Address, Orders
    ├── reducers/           # State reducers for each domain
    ├── custom-hooks/       # useBookActions, useUpdateCart, useToast, useMedia, useOutsideClick, useDocumentTitle
    ├── services/           # Shared api.js + catalog, auth, cart, wishlist, address, orders, and ai-services
    └── utils/              # formatPrice, recentlyViewed, cart/price helpers, filter-sort pipeline, validators
```

---

## Running Locally

### Prerequisites
- Node.js **18+** (v20 recommended)
- Running instance of [Bookery-server](https://github.com/bipin7yadav/Bookery-server) (default `http://localhost:5000`)

### Setup
```bash
# 1. Clone the repository
git clone https://github.com/bipin7yadav/Bookery.git
cd Bookery

# 2. Install dependencies
npm install

# 3. Create .env in the Bookery root
cat <<EOF > .env
REACT_APP_API_URL=http://localhost:5000/api
EOF

# 4. Start the development server
npm start
```

> **Note:** Create React App only reads `.env` at startup. Restart `npm start` whenever you modify `.env`.

### Optional Environment Variables
```env
REACT_APP_RAZORPAY_KEY=your_razorpay_test_key
REACT_APP_GUEST_USER_EMAIL=test@example.com
REACT_APP_GUEST_USER_PASSWORD=password123
```

---

## Deployment

For **Netlify** (or similar static hosts):
- Build command: `npm run build`
- Publish directory: `build`
- Environment variable: `REACT_APP_API_URL=https://<your-render-backend>.onrender.com/api` *(no trailing slash)*
- `netlify.toml` already configures the SPA `/* → /index.html` redirect.

---

## Contributing

1. Fork the repository and create a feature branch from `dev`.
2. Commit your changes with clear messages.
3. Open a pull request.

## License

Licensed under the [MIT License](./LICENSE).
