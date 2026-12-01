# DeliMart — Frontend

## Overview

The storefront uses HTML5, CSS3, vanilla JavaScript, JSON and the Fetch API. It provides a product catalog, separate registration and login screens, a signed-in account dashboard, a locally managed shopping cart and checkout. The Flask API runs on Render and connects to Aiven MySQL.

## Directory Structure

```text
frontend/
├── index.html
├── products.html
├── account.html
├── cart.html
├── style.css
├── app.js
├── shopping.js
├── account.js
├── D-M-removebg-preview.png
├── grocery-banner.png
├── images/products/
│   ├── apples.jpg
│   ├── bananas.jpg
│   ├── orange-juice.jpg
│   ├── white-bread.jpg
│   └── whole-milk.jpg
└── README.md
```

## Pages and Scripts

| File | Responsibility |
|---|---|
| `index.html` | Homepage, navigation and welcome banner |
| `products.html` | Product photos, prices, stock, category filters and Add to Cart |
| `account.html` | Registration, login, profile dashboard and purchase history |
| `cart.html` | Cart items, quantities, totals, checkout review and shipping address |
| `style.css` | Shared green visual theme and responsive layouts |
| `app.js` | Catalog retrieval, image mapping, category filtering, registration and login |
| `shopping.js` | Catalog caching, quantity limits, local cart and final checkout |
| `account.js` | Profile display/editing, order history/details and sign-out |

Scripts are loaded in the order `shopping.js`, `app.js`, `account.js`. Preserve this order and the existing logo, banner and product assets.

## Shopping Flow

1. The customer signs in with email and password. The API returns a bearer token and the frontend retrieves the catalog.
2. Product names, prices, photos and stock are rendered from catalog data. Photos use `ImageURL` when available and local SKU-based fallbacks otherwise.
3. Additions, quantity changes, removals, and subtotal calculations run locally. Quantity is limited by the cached inventory snapshot. Out-of-stock products cannot be added.
4. Review Checkout displays a shipping address field; the button changes to Place Order. No Reset Preview button or payment form is present.
5. Final submission sends the complete cart to the API. The server validates current inventory and expected prices before creating a pending order. Success clears the local cart and invalidates the cached catalog; a 409 conflict refreshes inventory and requires review.

The browser does not send a database request on each cart modification. Stock shown in the browser is not a reservation.

## Session Storage

| Key | Purpose |
|---|---|
| `delimart_token` | Current bearer token |
| `delimart_catalog` | Cached product catalog and stock snapshot |
| `delimart_local_cart` | Product IDs mapped to quantities |
| `delimart_order_uncertain` | Marker for an unconfirmed order submission |

Session storage is scoped to the browser origin and tab session. It is not a durable shopping-cart database. New login resets the catalog and cart; sign-out clears the main token, catalog and cart keys. The uncertain-order marker currently stores a token and is not cleared by the main session cleanup; remove or replace it with a noncredential marker as part of the final security review. Logout attempts server-side session revocation; if unreachable, browser sign-out still occurs with a warning. Do not copy tokens or sensitive information into screenshots or logs.

## Account Management

Registration collects first and last name, email, phone, street address, city, state, ZIP code, password and confirmation. The signed-in dashboard loads the customer's own profile, supports editing contact and address information, and displays purchase history and individual order details. Email changes require the current password. Sign-out is available through the profile menu and account dashboard.

## API Integration

Base URL: `https://deli-mart-api.onrender.com`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/products` | Product catalog and stock snapshot |
| POST | `/api/auth/register` | Customer registration |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Revoke session |
| GET | `/api/me` | Load profile |
| PATCH | `/api/me` | Save profile edits |
| GET | `/api/my/orders` | Purchase history |
| GET | `/api/my/orders/{order_id}` | Order details |
| POST | `/api/orders/client-cart` | Submit full cart |

See [API documentation](../api/README.md) for payloads and response behavior.

## Run Locally

From the project root:

```bash
cd frontend
python -m http.server 5500
```

Open `http://localhost:5500/` in a modern browser. Direct `file://` access is unsuitable for the current API CORS configuration. If using a different port or hostname, add that exact origin to the backend configuration. A public frontend deployment is not required.

## Catalog Compatibility

The current frontend category mapping follows the hosted dataset: 1 Beverages, 2 Snacks, 3 Dairy, 4 Bakery, 5 Frozen Foods, 6 Fruits and Vegetables, 7 Meat. Local image fallbacks use `PROD-001` through `PROD-005`. The repository's sample seed data uses different IDs and `DM-` SKUs; align the mappings or sample data before testing against a freshly seeded local database. Products without matching photographs display an image-unavailable fallback.

## Testing and Limitations

The cart update was reported working in local use. The latest account and order integrations still require live verification. Test registration, login, account isolation, profile persistence, sign-out, inventory limits, stock conflicts, order history, and final order/inventory changes. Responsive styling is included, but full device testing remains pending. Header search is not connected; About and Contact are placeholders. No online payment, shipping fee or tax calculation is implemented. Uncertain order responses must be checked in order history before retrying.

## Development Contributions and Credits

Original frontend development and website design: Damani Santiago and Remington Clyatt Woods, collaboratively. Post-capstone portfolio consolidation and frontend refinements: Paul Aurele Rene. Original logo and branding are retained. Earlier frontend styling incorporated HTML5 Boilerplate (MIT). The grocery banner is AI-generated; product photographs are local assets with source/license verification pending before public release.

## Related Documentation

- [Main project](../README.md)
- [Backend](../api/README.md)
- [Database](../database/README.md)
- [Screenshots](../docs/README.md)
