# Booknook (Bookery)

An AI-powered full-stack online bookstore built with **React**, **Tailwind CSS**, **Node.js / Express**, and **MongoDB Atlas**. Browse **100 real books** across 7 genres with real cover art, smart mood-based discovery, an **Ask AI Studio**, seamless cart & wishlist management, and Razorpay checkout.

> **Backend repository:** [Bookery-server](https://github.com/bipin7yadav/Bookery-server)

---

## What It Does

Booknook lets readers discover, evaluate, save, and purchase books effortlessly—combining standard e-commerce workflows with Gemini-powered book discovery:

### Core E-Commerce Features
- **Curated Storefront (`/`):** Modern hero banner with quick CTAs, service trust strip, **Popular Genres** grid (7 genres: Fiction, Non-Fiction, Romance, Classics, Fantasy, Mystery, Thriller), **Top Picks**, **Picked for You** (personalized for logged-in users), and **Recently Viewed** books.
- **Smart Catalog & Filtering (`/products`):** Filter by genre, book type (`Hardcover` / `Paperback`), price range, minimum rating, search text, and sort order. Active filters appear as removable chips with a **Clear all** button and a responsive slide-over filter drawer (with tap-to-close backdrop) below `lg` (`1024px`).
- **Quick View Modal:** Preview a book's cover, price, rating, tags, and synopsis directly from the catalog grid without leaving the page (`Esc` to close; scrollable with pinned close button on mobile and short viewports).
- **Rich Product Pages (`/products/:productId`):** Full synopsis, publication year, page count, ratings, discount details, **AI Book Brief**, **Ask AI about this book** button, **Readers Also Enjoyed** similar books, **Recently Viewed** shelf, and a sticky bottom Add-to-Cart + Ask AI bar on mobile/tablet.
- **Wishlist (`/wishlist`):** Save favorite books, see ratings and stock status, remove items with one click, atomically **Move to cart**, or **Move all to cart** in one request.
- **Cart & Coupons (`/cart`):** Server-validated pricing and deduplicated quantities, quantity stepper, **FREE delivery progress bar** (`₹500` threshold), savings banner, coupon modal, **Save for later** (atomic move to wishlist), **Complete Your Stack** AI companion suggestions, and **Clear cart**.
- **Checkout & Orders (`/checkout`, `/order-summary/:orderId`, `/profile/orders`):** Address selection, Razorpay checkout modal, saved order confirmation, and order history.
- **Authentication & Profile (`/login`, `/signup`, `/profile`):** JWT-based auth (`Bearer` token), optional "Remember me" persistence, guest demo login, protected routes, profile details, and saved address CRUD (`/profile/address`).

### AI & Smart Discovery Features
All AI calls run securely on `Bookery-server` (API keys never touch the browser) with graceful catalog fallbacks:
- **Ask AI Studio (`/ask-book`):**
  - **Explore Any Book:** Generate structured dossiers (overview, strengths, watch-outs, themes, spoiler-level toggle, follow-up Q&A) for any book—even titles not yet in the store, with a **Request This Book** button and similar in-store picks.
  - **Compare 2 Books:** Side-by-side comparison (tone, pacing, depth, best for, verdict) with store links when stocked.
  - **Reading Roadmap:** Step-by-step personalized reading plan for any learning or reading goal.
- **AI Book Concierge (`Ask AI` floating button):** Chat drawer where readers describe a mood, topic, or budget (e.g., *"cozy mystery under ₹500"*) and receive friendly picks backed by real database books with direct **Add to Cart**.
- **AI Mood / Semantic Search:** Toggle inside the Navbar search overlay (`Cmd/Ctrl + K`) powered by **Gemini embeddings** (`gemini-embedding-001`, 3072 dims) with optional MongoDB Atlas Vector Search and hybrid fallback.
- **AI Book Brief:** Concise non-spoiler summary, *"Best for"* reader personas, and theme tags on every product page, cached in MongoDB once generated.
- **Readers Also Enjoyed (Similar Books):** Vector-similarity recommendations (with genre/tag/author fallback) on product pages.
- **Picked for You:** Personalized homepage shelf computed from each logged-in user's wishlist, cart, and order history.
- **Complete Your Stack (Cart Companion):** AI-suggested companion reads inside `/cart`.

### UI/UX & Accessibility
- **Zero-bloat CSS animations:** Smooth card reveals (`fade-in-up`), modal transitions (`scale-in`), wishlist `heart-pop`, navbar `cart-bump`, and skeleton loading placeholders—all respecting `prefers-reduced-motion`.
- **Keyboard shortcuts:** `Cmd/Ctrl + K` opens search; `Esc` closes search, mobile menu, Quick View, and the AI Book Concierge drawer.
- **Mobile-first responsive design:** Fixed mobile drawer & search overlay (outside `<nav>` so `backdrop-blur` never clips them), touch-visible Quick View button, safe-area inset spacing on sticky bars/FABs, and compact header layout fitting down to `320px` screens.

---

## Tech Stack

- **Frontend:** React 18, React Router v6, Tailwind CSS, MUI Icons, Axios (shared client with Bearer JWT & `401` handling), React Toastify
- **State Management:** React Context API + co-located `useReducer` (`auth`, `products`, `filters`, `cart`, `wishlist`, `address`, `orders`)
- **Backend & DB:** Node.js, Express 4, MongoDB Atlas, Mongoose 6, JWT, `bcryptjs`, `helmet`, `express-rate-limit`
- **AI & Data:** Gemini API (`gemini-embedding-001` & Flash model), Open Library cover art, Unsplash genre banners
- **Payments:** Razorpay Checkout

---

## Folder Structure (Frontend)

Simplified to **46 `.js`/`.jsx` files across 8 flat folders** with direct imports (no barrel `index.js` indirection):

```text
Bookery/
├── public/                 # Static assets, manifest, favicons
├── netlify.toml            # SPA routing fallback for Netlify
├── tailwind.config.js      # Custom palette, shadows, animations
└── src/
    ├── index.js            # Entry point (Router + StateProvider + Portals + App)
    ├── App.jsx             # App shell, Navbar, Footer, BookConcierge, scroll-to-top, 401 handler
    ├── StateProvider.js    # Nested Context provider tree
    ├── Portals.jsx         # ToastPortal & ModalPortal
    ├── routes.jsx          # Public & Protected route definitions
    ├── hooks.js            # useBookActions, useUpdateCart, useToast, useMedia, useOutsideClick, useDocumentTitle
    ├── index.css           # Tailwind layers, skeleton utility, reduced-motion styles
    ├── assets/images/      # Icons, hero image, loader & not-found SVGs
    ├── components/         # ui.jsx, Navbar.jsx, Header.jsx, Footer.jsx, NotFound.jsx, BookCard.jsx,
    │                       # ProductList.jsx, QuickViewModal.jsx, BookConcierge.jsx, Filters.jsx,
    │                       # Cart.jsx, WishListItem.jsx, AddressForm.jsx, OrderItem.jsx
    ├── contexts/           # auth.js, products.js, filters.js, cart.js, wishlist.js, orders.js, address.js
    │                       # (reducers are co-located inside their matching context files)
    ├── pages/              # LandingPage.jsx, Products.jsx, ProductPage.jsx, AskBook.jsx, Cart.jsx,
    │                       # WishList.jsx, Checkout.jsx, Orders.jsx, OrderSummary.jsx, Profile.jsx, Auth.jsx
    ├── services/           # api.js (shared Axios instance), catalog.js, user.js, ai.js
    └── utils/              # cart.js, filters.js, format.js, validation.js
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
