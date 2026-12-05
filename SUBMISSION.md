# Submission — Take Ownership

## Team
- Do Hoai Vy

## URL
http://localhost:5173

## How to run

```bash
npm install
npm run seed
uv run python -m backend.create_admin
npm run dev
```

Then open http://localhost:5173.

Run the seed command for initial setup only, as it resets existing product and order data.

## Extras built

- Sort products by price (ascending/descending) and battery health (descending).
- Cart persistence using localStorage.
- Checkout validation for phone numbers and email addresses.
- Delete products in the admin panel with a confirmation dialog.
- Update order status; cancelled orders restore stock.
- Guest order lookup using order code and phone number.
- Admin overview with revenue, order count, and low-stock products.

## Custom extra feature

**Recently Viewed** — Stores the five most recently viewed products in localStorage and displays them on the home page when no filters are active. The viewing history persists after a browser refresh.

## Post-Challenge Improvements

The following features were implemented after the official challenge submission:

- Customer registration, login, and logout.
- Separate administrator login.
- JWT authentication using HttpOnly cookies.
- Password hashing with Argon2.
- Role-based access control for customers and administrators.
- Protected administrator routes.
- Role-based navigation.
- Persistent login sessions.
- Personal order history for authenticated customers.
- Secure guest order lookup with limited personal data exposure.
- Origin-based CSRF protection.
- Database migration to support user accounts.

## Authentication Routes

| Route | Description |
|---|---|
| `/login` | Customer login |
| `/register` | Customer registration |
| `/admin/login` | Administrator login |
| `/admin` | Protected administrator overview |
| `/orders` | Personal order history or guest order lookup |

## Extra setup steps

`npm install` runs `uv sync` automatically through the postinstall hook.

Create an administrator account by running:

```bash
uv run python -m backend.create_admin
```

Follow the terminal instructions to configure the administrator's name, email, and password.

Configure a persistent `JWT_SECRET` environment variable to preserve login sessions across backend restarts.

## What isn't finished

- Email verification and password recovery.
- Production deployment and production-grade security hardening.
- Full regression testing of the post-challenge authentication features.

## Test results

Previously verified results before the authentication improvements:

- pytest: 27/27 passed.
- Vitest: 8/8 passed.
- Playwright E2E: 3/3 passed.

Post-challenge frontend production build: passed.

Additional authentication and authorization tests have been implemented but their final results have not been documented here.

## Development disclosure

Official challenge submission commit: `79db69a`.

The post-challenge improvements were developed with assistance from Kiro and ChatGPT after the official challenge submission deadline.