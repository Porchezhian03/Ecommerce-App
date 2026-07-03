# ShopEase — Full-Stack MERN E-Commerce Project

A complete e-commerce app: JWT auth, product catalog with search/filter, wishlist, cart,
checkout with Stripe, order tracking, and an admin dashboard with Cloudinary image uploads.

## Folder structure

```
ecommerce-mern/
  backend/     Node + Express + MongoDB API
  frontend/    React (Vite) client
```

## Tech stack

- **MongoDB** (Atlas free tier is fine) via Mongoose
- **Express** REST API
- **React** (Vite) + React Router + Context API
- **JWT** for authentication
- **Stripe** for payments (card element)
- **Cloudinary** for product image storage

---

## STEP 1 — Prerequisites

Install:
- Node.js 18+ (`node -v`)
- A MongoDB Atlas cluster (free): https://www.mongodb.com/cloud/atlas — create a cluster, a
  database user, and copy the connection string.
- A free Cloudinary account: https://cloudinary.com/ — copy Cloud name, API key, API secret
  from the dashboard.
- A free Stripe account: https://dashboard.stripe.com/register — copy your **test** publishable
  and secret keys from Developers → API keys.

---

## STEP 2 — Backend setup

```bash
cd ecommerce-mern/backend
npm install
cp .env.example .env
```

Open `.env` and fill in:

```
PORT=5000
MONGO_URI=<your Atlas connection string>
JWT_SECRET=<any long random string>
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=<from Cloudinary dashboard>
CLOUDINARY_API_KEY=<from Cloudinary dashboard>
CLOUDINARY_API_SECRET=<from Cloudinary dashboard>

STRIPE_SECRET_KEY=<sk_test_... from Stripe dashboard>
```

Run it:

```bash
npm run dev
```

You should see `MongoDB connected...` and `Server running on port 5000`.
Visit http://localhost:5000 — you should see "E-commerce API is running...".

### Backend API reference

| Method | Route                              | Access        | Purpose                          |
|--------|-------------------------------------|---------------|-----------------------------------|
| POST   | /api/auth/register                  | Public        | Register                          |
| POST   | /api/auth/login                     | Public        | Login, returns JWT                |
| GET    | /api/auth/me                        | Private       | Current user profile              |
| PUT    | /api/auth/me                        | Private       | Update profile / address          |
| GET    | /api/products                       | Public        | List products (search/filter/page)|
| GET    | /api/products/:id                   | Public        | Product detail                    |
| GET    | /api/products/categories/list       | Public        | Distinct categories                |
| POST   | /api/products                       | Admin         | Create product (multipart images) |
| PUT    | /api/products/:id                   | Admin         | Update product                     |
| DELETE | /api/products/:id                   | Admin         | Delete product                     |
| POST   | /api/products/:id/reviews           | Private       | Add a review                       |
| GET    | /api/cart                           | Private       | Get cart                           |
| POST   | /api/cart                           | Private       | Add to cart                        |
| PUT    | /api/cart/:productId                | Private       | Update quantity                    |
| DELETE | /api/cart/:productId                | Private       | Remove from cart                   |
| GET    | /api/wishlist                       | Private       | Get wishlist                       |
| POST   | /api/wishlist/:productId            | Private       | Toggle wishlist item               |
| POST   | /api/payment/create-payment-intent  | Private       | Stripe PaymentIntent               |
| POST   | /api/orders                         | Private       | Create order after payment         |
| GET    | /api/orders/myorders                | Private       | My orders                          |
| GET    | /api/orders/:id                     | Private       | Order detail / tracking            |
| GET    | /api/orders                         | Admin         | All orders                         |
| PUT    | /api/orders/:id/status              | Admin         | Update order status                |
| GET    | /api/admin/stats                    | Admin         | Dashboard stats                    |

`Search` uses MongoDB's text index (`?keyword=shoes`). `Filter` supports
`?category=Shoes&minPrice=10&maxPrice=100&sort=price_asc`.

---

## STEP 3 — Frontend setup

Open a **new terminal**:

```bash
cd ecommerce-mern/frontend
npm install
cp .env.example .env
```

Fill in `.env`:

```
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLIC_KEY=<pk_test_... from Stripe dashboard>
```

Run it:

```bash
npm run dev
```

Visit http://localhost:5173 — the store front end should load.

---

## STEP 4 — Create your first admin user

There's no public "become admin" button (by design — anyone could abuse it). After you register
a normal account through the UI, promote it to admin directly in MongoDB:

1. In MongoDB Atlas, open your cluster → Browse Collections → `ecommerce` → `users`.
2. Find your user document and change `role` from `"user"` to `"admin"`.
3. Log out and log back in on the site. You'll now see an **Admin** link in the navbar.

From the Admin Dashboard you can add products (with image upload to Cloudinary), see stats, and
update order statuses.

---

## STEP 5 — Test a full purchase flow

1. As admin, add a couple of products with images and stock.
2. Log in as a normal user (or register a second account).
3. Search/filter on the home page, view a product, add to cart.
4. Go to Cart → Checkout → enter a shipping address.
5. On the payment screen, use a Stripe **test card**: `4242 4242 4242 4242`, any future expiry,
   any CVC, any ZIP.
6. After payment succeeds, you're redirected to the order tracking page.
7. As admin, go to Admin → Orders and advance the order status — refresh the tracking page as a
   user to see the tracker update.

---

## Notes on swapping Stripe for Razorpay

The payment layer is isolated in `backend/controllers/paymentController.js` and
`frontend/src/pages/Checkout.jsx`. To use Razorpay instead:
- Backend: replace the Stripe PaymentIntent call with `razorpay.orders.create(...)` and return
  the Razorpay `order_id` instead of `clientSecret`.
- Frontend: swap `@stripe/react-stripe-js` for the Razorpay Checkout.js script, and open the
  Razorpay modal with the returned `order_id` instead of mounting `<PaymentElement />`.
- Everything downstream (order creation, tracking, admin) stays the same since it only cares
  about a generic `paymentInfo: { id, status }` object.

## Going to production

- Set `NODE_ENV=production` and never commit `.env` files.
- Add Stripe **webhooks** to confirm payment server-side instead of trusting only the client
  response (prevents a tampered client from marking a fake payment as successful).
- Add rate limiting (e.g. `express-rate-limit`) and `helmet` to the Express app.
- Deploy backend to Render/Railway/EC2, frontend to Vercel/Netlify, and set `CLIENT_URL` /
  `VITE_API_URL` to the real deployed URLs.
- Add pagination indexes and consider Redis caching for the product catalog at scale.
