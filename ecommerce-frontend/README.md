# AddisMart Web

React storefront for the [AddisMart API](https://github.com/segnig123/ecommerce-api).

## Stack
React 19, Vite, React Router, Axios, Context API, plain CSS, Stripe Checkout.

## Setup
Needs Node.js 22.12+ and a running API.
```bash
cd ecommerce-frontend
npm ci
cp .env.example .env      # set VITE_API_BASE_URL
npm run dev               # http://localhost:5173
```
The API must list `http://localhost:5173` in `CORS_ALLOWED_ORIGINS`.

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | API address, built into the bundle. Never put secrets in `VITE_` variables. |

| Script | Does |
|---|---|
| `npm run dev` | development server |
| `npm run build` / `npm run preview` | production build / preview it |
| `npm run lint` | ESLint |
| `npm test` | unit tests (Node's built-in runner) |

## Structure
```
src/
  components/   Navbar, ProductCard, OrderCard, ChangePasswordForm, ProtectedRoute
  context/      auth and cart providers and hooks
  pages/        one file per route
  services/     Axios client (token refresh, logout), Stripe redirect
  utils/        errors, pagination, order rules, validation
tests/          unit tests
```

## Features
* **Authentication:** register and log in with JWT. Expired access tokens refresh automatically. Protected pages send you to login and then back where you were going. Network, server and rate-limit errors are reported as what they are.
* **Products:** all products and categories (every page is fetched), search, category filter, price sorting, details.
* **Cart:** add, change quantity, remove, clear. Stored on the server per account.
* **Checkout and Stripe:** shipping details, then Stripe's hosted page. The app never sees card data. The success page waits for the API to confirm payment.
* **My Orders (`/orders`):** history and details, pay an unpaid order (reuses the same order), cancel unpaid orders. An expired payment session cancels the order; your cart is kept so you can check out again.
* **Password recovery:** `/forgot-password` sends a link to `/reset-password`. The token is removed from the address bar and kept only in memory, so reloading means opening the link again.
* **Change password:** on the Profile page.
* **Logout:** clears this browser at once, then asks the API to blacklist the refresh token.

Tokens are kept in `localStorage`, which any script on the page could read; avoid adding untrusted third-party scripts.

## Deployment (Vercel)
1. Set the project's **Root Directory** to `ecommerce-frontend`.
2. Set `VITE_API_BASE_URL` to the deployed API and redeploy. `vercel.json` handles client-side routes.
3. On the API, using your real frontend address:
   * `CORS_ALLOWED_ORIGINS=https://YOUR-FRONTEND`
   * `FRONTEND_URL=https://YOUR-FRONTEND`
   * `STRIPE_SUCCESS_URL=https://YOUR-FRONTEND/payment/success?session_id={CHECKOUT_SESSION_ID}`
   * `STRIPE_CANCEL_URL=https://YOUR-FRONTEND/payment/cancelled`

Deploy the API first, so the logout, password reset and refund endpoints exist.
