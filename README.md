# DealSnap 🔍💰

**Real-time price comparison across Amazon, Flipkart, Apple, and 100+ sellers — all in one search.**

Built with React + MUI (frontend), Node.js + Express (backend), MongoDB, and the SerpAPI Google Shopping & Immersive Product APIs.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔍 **Product Search** | Keyword search with India-locale pricing (₹) |
| 💸 **Price Comparison** | Side-by-side offers from all sellers for any product |
| 🟢 **Best Price Badge** | Automatically highlights the cheapest seller |
| ⚡ **Fastest Delivery** | Flags next-day / same-day delivery options |
| 📊 **Sort & Filter** | Price low→high, high→low, price range slider |
| 🎨 **Product Variants** | Color/capacity variant switching |
| ❤️ **Wishlist** | Save/remove products (requires login) |
| 🔐 **Auth** | JWT signup/login with hashed passwords |
| ⚡ **Caching** | 30-min search cache, 1-hr product cache (saves API credits) |
| 📱 **Responsive** | Mobile + desktop |

---

## 🗂 Project Structure

```
dealsnap/
├── package.json              ← root scripts (runs both servers)
├── .gitignore
│
├── backend/
│   ├── server.js             ← Express entry point
│   ├── nodemon.json
│   ├── .env.example
│   ├── config/
│   │   └── db.js             ← MongoDB connection
│   ├── models/
│   │   ├── User.js           ← Auth (bcrypt)
│   │   └── Wishlist.js       ← User wishlist
│   ├── services/
│   │   └── serpApiService.js ← All SerpAPI logic + normalization + cache
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── searchController.js
│   │   ├── productController.js
│   │   └── wishlistController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── search.js
│   │   ├── product.js
│   │   └── wishlist.js
│   ├── middleware/
│   │   ├── auth.js           ← JWT protect middleware
│   │   └── rateLimiter.js    ← SerpAPI + auth rate limits
│   └── utils/
│       └── response.js       ← sendSuccess / sendError helpers
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx          ← Entry (ErrorBoundary + Theme + Router)
        ├── App.jsx           ← Routes + Footer
        ├── theme.js          ← Dark luxury MUI theme
        ├── index.css         ← Global styles + animations
        ├── pages/
        │   ├── HomePage.jsx       ← Hero, search, trending categories
        │   ├── SearchPage.jsx     ← Results grid, sort, price filter
        │   ├── ProductPage.jsx    ← Full comparison + store cards + reviews
        │   ├── WishlistPage.jsx   ← Saved products
        │   ├── AuthPage.jsx       ← Login / Signup
        │   └── NotFoundPage.jsx   ← 404
        ├── components/
        │   └── common/
        │       ├── Navbar.jsx
        │       ├── SearchBar.jsx
        │       ├── ProductCard.jsx
        │       ├── Footer.jsx
        │       ├── Skeletons.jsx  ← Shimmer loading states
        │       └── ErrorBoundary.jsx
        ├── store/
        │   ├── authStore.js       ← Zustand + JWT persist
        │   └── wishlistStore.js   ← Zustand wishlist
        ├── hooks/
        │   └── useSearch.js       ← useSearch() + useProductDetail()
        └── services/
            └── api.js             ← Axios instance + interceptors
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- SerpAPI key — [get one free at serpapi.com](https://serpapi.com) (100 free searches/month)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd dealsnap

# Install root dev tools (concurrently)
npm install

# Install backend + frontend dependencies
npm run install:all
```

### 2. Configure Environment

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/dealsnap
SERP_API_KEY=your_serpapi_key_here
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRE=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 3. Run

```bash
# Run both backend and frontend simultaneously
npm run dev
```

- **Frontend** → http://localhost:5173
- **Backend**  → http://localhost:5000
- **Health check** → http://localhost:5000/api/health

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Body | Auth |
|--------|----------|------|------|
| `POST` | `/api/auth/signup` | `{ name, email, password }` | — |
| `POST` | `/api/auth/login` | `{ email, password }` | — |
| `GET` | `/api/auth/me` | — | ✅ Bearer |

### Search
| Method | Endpoint | Query Params | Auth |
|--------|----------|--------------|------|
| `GET` | `/api/search` | `q, sort_by, min_price, max_price, page` | — |
| `GET` | `/api/search/trending` | — | — |
| `GET` | `/api/search/categories` | — | — |

**sort_by values:** `1` = price low→high, `2` = price high→low

### Product
| Method | Endpoint | Query Params | Auth |
|--------|----------|--------------|------|
| `GET` | `/api/product` | `token, more_stores` | — |
| `GET` | `/api/product/more-stores` | `token` | — |

### Wishlist
| Method | Endpoint | Body | Auth |
|--------|----------|------|------|
| `GET` | `/api/wishlist` | — | ✅ |
| `POST` | `/api/wishlist` | `{ productId, title, price, ... }` | ✅ |
| `DELETE` | `/api/wishlist/:productId` | — | ✅ |
| `DELETE` | `/api/wishlist/clear` | — | ✅ |

---

## ⚙️ How SerpAPI Integration Works

### Search Flow
```
User types "iPhone"
  → GET /api/search?q=iPhone&gl=in&location=India
  → serpApiService checks NodeCache (30 min TTL)
  → Cache miss → calls SerpAPI google_shopping engine
  → Normalizes ALL fields (price, rating, delivery, token, etc.)
  → Returns to frontend
```

### Product Detail Flow
```
User clicks a product card
  → Card has immersive_product_page_token from search result
  → GET /api/product?token=<base64token>&more_stores=true
  → serpApiService checks NodeCache (1 hr TTL)
  → Cache miss → calls SerpAPI google_immersive_product engine
  → Normalizes stores, detects bestPriceIndex + fastestDeliveryIndex
  → Returns full product with variants, reviews, videos, etc.
```

### Variant Navigation
Clicking a color/capacity chip on the product page extracts the `page_token` from the variant's `serpapi_link` and re-navigates to `/product?token=<new_token>` — loading that specific variant's offers.

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary gold | `#FFB800` |
| Accent orange | `#FF6B35` |
| Background | `#080810` |
| Card surface | `#0f0f1a` |
| Text | `#F0EDE8` |
| Muted text | `#9896A4` |
| Success | `#22C55E` |
| Error | `#EF4444` |
| Display font | Syne (700–800) |
| Body font | DM Sans (300–500) |

---

## 🔒 Security

- **Passwords** hashed with bcrypt (salt rounds: 12)
- **JWT** stored in `localStorage` via Zustand persist, 7-day expiry
- **Auth rate limit** — 10 attempts / 15 min per IP
- **SerpAPI rate limit** — 30 requests / 5 min per IP
- **Helmet.js** — sets secure HTTP headers
- **CORS** — restricted to `FRONTEND_URL`
- **Input validation** — express-validator on all auth routes

---

## 🧩 Extending

### Add a new category to homepage trending
In `backend/controllers/searchController.js`, add to the `CATEGORIES` array:
```js
{ id: 'gaming', label: 'Gaming', query: 'gaming console PS5 Xbox', icon: '🎮' }
```

### Add more sort options
SerpAPI `sort_by` supports `1` (low→high) and `2` (high→low). For custom sorts (e.g. by rating), sort the returned `products` array in `serpApiService.js` before caching.

### Deploy to production
1. Build frontend: `npm run build` → serves `frontend/dist/`
2. Set `NODE_ENV=production` in backend `.env`
3. Serve frontend static files from Express or a CDN
4. Use MongoDB Atlas for managed database
5. Set `FRONTEND_URL` to your production domain

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend framework | React 18 + Vite |
| UI library | Material UI v5 |
| State management | Zustand |
| Routing | React Router v6 |
| Animations | Framer Motion |
| HTTP client | Axios |
| Backend framework | Express.js |
| Database | MongoDB + Mongoose |
| Authentication | JWT + bcryptjs |
| API data | SerpAPI (Google Shopping + Immersive Product) |
| Caching | node-cache (in-memory) |
| Security | Helmet, express-rate-limit, express-validator |

---

## 📝 Notes

- All prices are in **INR (₹)** — the API is called with `gl=in` and `location=India`
- Free SerpAPI plan gives **100 searches/month** — caching minimises usage significantly
- `more_stores=true` is always passed on product detail calls to get up to 13 sellers
- The `immersive_product_page_token` in each shopping result is the key that links to full price comparison

---

*Built with ❤️ — DealSnap*
