# DeliMart — Supermarket E-Commerce Website

<p align="center">
  <img src="frontend/D-M-removebg-preview.png" width="450" alt="DeliMart Logo">
</p>

<p align="center">
  A full-stack supermarket e-commerce capstone project.
</p>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![JSON](https://img.shields.io/badge/JSON-292929?style=for-the-badge&logo=json&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Aiven](https://img.shields.io/badge/Aiven-FF3554?style=for-the-badge&logo=aiven&logoColor=white)
![Render](https://img.shields.io/badge/Render-000000?style=for-the-badge&logo=render&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)

## Project Overview

DeliMart is a full-stack supermarket e-commerce website developed as a collaborative capstone project in the Computer Programming and Analysis program at Valencia College. The project demonstrates relational database design, REST API development, customer authentication, frontend integration and cloud deployment.

The post-capstone portfolio version extends the original storefront with a responsive product catalog, customer account management and a client-side shopping cart. The frontend runs locally over HTTP and communicates with a Flask API hosted on Render and a MySQL database hosted on Aiven.

## Features

- Product catalog with real product photographs, prices, stock quantities and category filters.
- Separate customer registration and sign-in forms, with customer contact and address information.
- Personal account dashboard, profile editing, purchase history, order details and sign-out.
- Cached product catalog and browser-based cart using `sessionStorage`.
- Instant cart additions, quantity changes, removals and subtotal calculations without per-click API requests.
- Quantity limits based on cached stock availability.
- Checkout review with a shipping address and single-request final order submission.
- Server-side price and stock validation, transactional order creation and inventory deduction.

## Website Preview

The following images are **historical previews** from the earlier project version, not current end-to-end test evidence. See [documentation and screenshot status](docs/README.md) for the current capture plan.

| Homepage design concept | Earlier product catalog |
|---|---|
| ![Homepage design concept](docs/screenshots/homepage.jpeg) | ![Earlier product catalog](docs/screenshots/products.jpeg) |

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5, CSS3 | Page structure and responsive styling |
| Vanilla JavaScript, Fetch API, JSON | Browser logic, caching and API communication |
| Python, Flask, Flask-CORS | REST API and cross-origin configuration |
| MySQL, MySQL Connector/Python | Relational data storage and SQL access |
| Aiven | Managed MySQL database |
| Render, Gunicorn | Backend hosting and production WSGI server |
| Git, GitHub | Version control and collaboration |

## System Architecture

```mermaid
flowchart TD
    A[Customer browser] --> B[HTML CSS JavaScript]
    B <--> C[Session storage: token, catalog, cart]
    B <-->|HTTPS JSON: login, catalog, profile, orders| D[Flask API on Render]
    D <-->|SQL over TLS| E[(MySQL on Aiven)]
    C -->|Final cart submission| B
```

After login, the catalog and stock snapshot are retrieved and cached in the browser. Shopping operations use this snapshot locally; it is not an inventory reservation. The API validates the current price and available quantity at final submission, locks the relevant records, creates a pending order and deducts stock in one transaction. A conflict triggers inventory refresh and another customer review.

## Repository Structure

```text
DeliMart/
├── api/
│   ├── app.py
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   ├── ERD.png
│   └── README.md
├── frontend/
│   ├── index.html
│   ├── products.html
│   ├── account.html
│   ├── cart.html
│   ├── style.css
│   ├── app.js
│   ├── shopping.js
│   ├── account.js
│   ├── D-M-removebg-preview.png
│   ├── grocery-banner.png
│   ├── images/products/
│   │   ├── apples.jpg
│   │   ├── bananas.jpg
│   │   ├── orange-juice.jpg
│   │   ├── white-bread.jpg
│   │   └── whole-milk.jpg
│   └── README.md
├── docs/
│   ├── README.md
│   └── screenshots/
│       ├── homepage.jpeg
│       └── products.jpeg
├── .gitignore
└── README.md
```

## Database Design

The database contains ten relational tables: `categories`, `products`, `inventory`, `customers`, `orders`, `orderdetails`, `users`, `shop_accounts`, `shop_cart` and `shop_sessions`. The current storefront uses browser storage for cart selections; `shop_cart` remains available for the original API routes.

![DeliMart database ERD](database/ERD.png)

See [Database Documentation](database/README.md) for table descriptions, relationships and setup notes.

## REST API

Base URL: `https://deli-mart-api.onrender.com`

The updated backend defines 18 application endpoints (excluding Flask's automatic routes). Protected operations use a bearer token and derive customer identity from the authenticated session, not from a customer ID submitted by the browser.

| Method | Endpoint | Access / purpose |
|---|---|---|
| GET | `/` | Public — API status |
| GET | `/api/categories` | Public — categories |
| GET | `/api/products` | Public — active products, prices and stock; optional `search` and `category` filters |
| GET | `/api/products/{product_id}` | Public — product details |
| POST | `/api/auth/register` | Public — create customer and login account |
| POST | `/api/auth/login` | Public — authenticate and issue bearer token |
| POST | `/api/auth/logout` | Authenticated — revoke current session |
| GET | `/api/me` | Authenticated — retrieve own customer profile |
| PATCH | `/api/me` | Authenticated — update own profile |
| GET | `/api/cart` | Authenticated — legacy server-side cart |
| POST | `/api/cart/items` | Authenticated — legacy cart addition |
| PATCH | `/api/cart/items/{product_id}` | Authenticated — legacy quantity update |
| DELETE | `/api/cart/items/{product_id}` | Authenticated — legacy item removal |
| POST | `/api/checkout/quote` | Authenticated — legacy server-side cart quote |
| POST | `/api/orders` | Authenticated — legacy server-side cart order |
| POST | `/api/orders/client-cart` | Authenticated — validate and submit complete browser cart |
| GET | `/api/my/orders` | Authenticated — own order history |
| GET | `/api/my/orders/{order_id}` | Authenticated — own order details |

See [Backend Documentation](api/README.md) for request examples, setup and deployment.

## Implementation Status

| Feature | Current source-code status |
|---|---|
| Product catalog, photographs and category filtering | Integrated |
| Registration and email/password login | Integrated |
| Profile display, editing and sign-out | Integrated in latest account update |
| Local cart and cached inventory | Integrated; cart update reported working |
| Checkout review and order submission | Integrated; live order transaction testing pending |
| Purchase history and individual order details | Integrated in latest account update |
| Product search | API supports search; frontend search interface not connected |
| Payment processing | Not implemented |

Status reflects the supplied source packages, not a certification of live deployment or end-to-end operation. Registration, profile changes, order creation, inventory deduction, account isolation and session revocation require live verification.

## Getting Started

Prerequisites: a modern browser, Python 3 and an internet connection for the hosted API. Clone the repository or extract the project ZIP. From the repository root:

```bash
cd frontend
python -m http.server 5500
```

Open `http://localhost:5500/`. Use the HTTP development server rather than opening HTML files directly with `file://`. The exact frontend origin must be allowed in the API's `FRONTEND_ORIGINS` setting. Use the same origin and browser tab throughout a shopping session.

The backend deployment is maintained separately from this portfolio repository. Backend changes must also be committed to the Render-connected `deli-mart-api` repository and deployed. See [Backend setup](api/README.md) and [Database setup](database/README.md).

## Development Team

### Paul Aurele Rene

- Backend development
- Relational database design and implementation
- REST API development
- Cloud database integration
- Backend deployment
- GitHub repository management

### Maddisan Harris

- Backend development
- Relational database design and implementation
- REST API development
- Cloud database integration
- Backend deployment
- Technical documentation
- Capstone presentation leadership and delivery

### Damani Santiago

- Frontend development
- Website design
- User interface implementation

### Remington Clyatt Woods

- Frontend development
- Website design
- User interface implementation

Backend development, database implementation, API
integration, and cloud deployment were completed
collaboratively by Paul Aurele Rene and Maddisan Harris.

Frontend development and website design were completed
collaboratively by Damani Santiago and Remington Clyatt Woods.

## Post-Capstone Refinements

Following the original capstone development, Paul Aurele Rene consolidated the project into a structured professional portfolio repository. Subsequent refinements include repository organization, source cleanup, consistent storefront styling, product photography integration, customer account interfaces, cached inventory and local cart logic, transactional client-cart checkout and updated technical documentation.

The original team contributions remain credited above.

## Security Practices

- Environment-based database configuration and TLS certificate verification.
- Password hashing, hashed server-side session tokens and seven-day token expiry.
- Parameterized SQL and authenticated customer-specific profile and order access.
- Current-password verification for email changes; other sessions revoked after a change.
- Server-side price and stock validation independent of browser data.
- Local session cleanup on sign-out and server-side token revocation when reachable.

## Project Limitations

DeliMart is an academic project, not a production commercial store. Online payment, shipping fees and taxes, verified email ownership, password recovery, production-grade abuse protection and durable duplicate-order prevention are not implemented. Pending orders are not paid orders. If submission status is uncertain, check order history before retrying. The header search and About/Contact sections remain incomplete. Cached stock is a snapshot and may become stale; a fresh catalog is retrieved on a checkout conflict or new shopping session. The sample seed data uses different category IDs and SKUs from the hosted catalog; align them before using the local sample database with the existing frontend mappings. Final mobile, security and end-to-end testing remain outstanding, including removal of the token-valued uncertain-order marker during session cleanup.

## Academic Information

| Item | Details |
|---|---|
| Institution | Valencia College |
| Program | Computer Programming and Analysis |
| Project | DeliMart Supermarket E-Commerce Website |
| Project Type | Collaborative Capstone |
| Location | Orlando, Florida, United States |

## Credits

The original DeliMart logo and branding are retained from the capstone project. The original frontend used HTML5 Boilerplate components distributed under the MIT License. The grocery banner is an AI-generated visual asset from the post-capstone redesign. Product photographs are separate assets; their exact source URLs and license attributions must be verified against the actual files before public release.

## Documentation

- [Frontend Documentation](frontend/README.md)
- [Backend Documentation](api/README.md)
- [Database Documentation](database/README.md)
- [Screenshot Documentation](docs/README.md)
