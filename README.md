# NOVA — Modern Full-Stack E-Commerce Store

A full-stack MERN e-commerce web application built for **CodeAlpha Full Stack Development Internship (Task 1)**. NOVA features a dark obsidian & electric violet/blue design system, JWT authentication, server-validated shopping cart synchronization, Cash on Delivery (COD) checkout with atomic stock management, and full order lifecycle tracking.

---

## Features

- **Modern Dark UI & Animations**: Tailwind CSS design system with glassmorphism, Framer Motion page transitions, hover image zoom, staggered product cards, slide-over cart drawer, and loading skeletons.
- **Product Catalog & Discovery**: MongoDB-backed product listing with category filtering, full-text search, price/rating sorting, pagination, related products, and stock availability checks.
- **JWT Authentication & Security**: User registration and login with `bcryptjs` password hashing, `express-validator` request validation, protected API routes, and automatic session hydration.
- **Persistent Shopping Cart**: Guest carts persist in `localStorage` and automatically merge into the user's MongoDB cart upon login/registration. All prices and stock limits are enforced server-side.
- **Cash on Delivery (COD) Checkout**: Server-side price calculation, atomic stock decrement (using MongoDB transactions where supported with standalone atomic fallback), order confirmation, and automatic cart clearing.
- **Order Management & Profile**: View order history, inspect order details, cancel eligible (`Pending` / `Processing`) orders with automatic stock restoration, and update saved shipping addresses.

---

## Technology Stack

### Frontend
- React 18 + Vite
- React Router DOM v6
- Tailwind CSS
- Framer Motion
- Axios
- Lucide React

### Backend
- Node.js + Express.js
- MongoDB + Mongoose ODM
- JSON Web Tokens (`jsonwebtoken`)
- `bcryptjs`
- `express-validator`

---

## Screenshots

> Add screenshots of your running NOVA storefront here before submitting:
> - `docs/screenshots/home.png` — Landing Page & Featured Products
> - `docs/screenshots/catalog.png` — Product Listing & Filters
> - `docs/screenshots/product-details.png` — Product Details & Cart Drawer
> - `docs/screenshots/checkout.png` — COD Checkout & Order Confirmation

---

## Project Structure

```text
nova-ecommerce/
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd nova-ecommerce
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create `server/.env` from `server/.env.example`:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

### 3. Database Setup & Seeding
Make sure MongoDB (local instance or MongoDB Atlas) is running and `MONGODB_URI` is set in `server/.env`, then seed the sample NOVA products:
```bash
cd server
npm run seed
```

Start the backend server:
```bash
npm run dev
```
The API will be available at `http://localhost:5000`.

### 4. Frontend Setup
```bash
cd client
npm install
```

Create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite development server:
```bash
npm run dev
```
The storefront will be available at `http://localhost:5173`.

---

## API Overview

| Group | Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Public | Register a new user |
| **Auth** | `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| **Auth** | `GET` | `/api/auth/me` | Private | Get current authenticated user |
| **Products** | `GET` | `/api/products` | Public | Filter, search, sort & paginate products |
| **Products** | `GET` | `/api/products/featured` | Public | Get featured products |
| **Products** | `GET` | `/api/products/:id` | Public | Get product details & related items |
| **Cart** | `GET` | `/api/cart` | Private | Get user's synced cart |
| **Cart** | `POST` | `/api/cart` | Private | Add product to cart |
| **Cart** | `PUT` | `/api/cart/:productId` | Private | Update item quantity |
| **Cart** | `DELETE` | `/api/cart/:productId` | Private | Remove item from cart |
| **Orders** | `POST` | `/api/orders` | Private | Place COD order & decrement stock |
| **Orders** | `GET` | `/api/orders/my-orders` | Private | List current user's orders |
| **Orders** | `GET` | `/api/orders/:id` | Private | Get order details (owner only) |
| **Orders** | `PUT` | `/api/orders/:id/cancel` | Private | Cancel Pending/Processing order & restore stock |
| **Users** | `GET` | `/api/users/profile` | Private | Get user profile |
| **Users** | `PUT` | `/api/users/profile` | Private | Update user profile & shipping address |

---

## Testing Checklist

1. Register a new account and verify JWT session persistence on refresh.
2. Browse products, filter by category, search by name, and sort by price.
3. Open a product details page and verify quantity selector respects available stock.
4. Add items to cart, adjust quantities, refresh the page, and confirm cart persistence.
5. Complete Cash on Delivery checkout and verify order creation and stock reduction in MongoDB.
6. View order history in **My Orders** and test cancelling a `Pending` order to verify stock restoration.
7. Log out and verify `/profile`, `/orders`, and `/checkout` redirect unauthenticated users to `/login` and protected API routes return `401`.
