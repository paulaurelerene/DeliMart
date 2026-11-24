
# DeliMart REST API

## Overview

The DeliMart REST API provides backend services for a supermarket e-commerce website. It handles product browsing, customer authentication, shopping carts, inventory validation, checkout, and order processing.

## Technology Stack

- Python
- Flask
- Flask-CORS
- MySQL
- MySQL Connector/Python
- Python-dotenv
- Gunicorn
- Aiven Cloud
- Render

## Features

- RESTful API architecture
- Product search and category filtering
- Customer registration and authentication
- Password hashing
- Bearer token authentication
- Server-side shopping cart
- Inventory availability validation
- Transaction-based order processing
- Customer order history
- Environment-based configuration
- SSL database connection
- Cross-Origin Resource Sharing (CORS)

## Architecture

```mermaid
flowchart TD
    A[Supermarket Website] -->|HTTP / JSON| B[Flask REST API]
    B --> C[Authentication]
    B --> D[Product Catalog]
    B --> E[Shopping Cart]
    B --> F[Order Processing]
    C --> G[(MySQL Database)]
    D --> G
    E --> G
    F --> G
```

## API Endpoints

### Public Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API service status |
| GET | `/api/categories` | Retrieve categories |
| GET | `/api/products` | Retrieve active products |
| GET | `/api/products/{product_id}` | Retrieve product details |
| POST | `/api/auth/register` | Register a customer |
| POST | `/api/auth/login` | Authenticate a customer |

### Authentication and Profile

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/logout` | End customer session |
| GET | `/api/me` | Retrieve customer profile |
| PATCH | `/api/me` | Update account email |

### Shopping Cart

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/cart` | Retrieve shopping cart |
| POST | `/api/cart/items` | Add product to cart |
| PATCH | `/api/cart/items/{product_id}` | Update product quantity |
| DELETE | `/api/cart/items/{product_id}` | Remove product from cart |

### Checkout and Orders

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/checkout/quote` | Calculate order total |
| POST | `/api/orders` | Place an order |
| GET | `/api/my/orders` | Retrieve customer orders |
| GET | `/api/my/orders/{order_id}` | Retrieve order details |

## Request Examples

### Product Search

```http
GET /api/products?search=milk
```

### Category Filtering

```http
GET /api/products?category=2
```

### Customer Login

```json
{
  "email": "customer@example.com",
  "password": "ExamplePassword123"
}
```

### Authentication Header

Protected endpoints require a valid Bearer token.

```http
Authorization: Bearer ACCESS_TOKEN
```

### Add Product to Cart

```json
{
  "ProductID": 1,
  "Quantity": 2
}
```

### Place Order

```json
{
  "ShippingAddress": "123 Example Street"
}
```

## Environment Variables

| Variable | Description |
|---|---|
| DB_HOST | MySQL server hostname |
| DB_PORT | MySQL server port |
| DB_USER | Database username |
| DB_PASSWORD | Database password |
| DB_NAME | Database name |
| DB_SSL_CA | SSL CA certificate path |
| FRONTEND_ORIGINS | Allowed frontend origins |
| FLASK_DEBUG | Flask debug configuration |

## Local Installation

### Create a virtual environment

```bash
python -m venv venv
```

### Activate the environment on Windows

```bash
venv\Scripts\activate
```

### Install dependencies

```bash
pip install -r requirements.txt
```

### Database Configuration

- Execute `database/schema.sql` from the project root using MySQL Workbench.
- Optionally execute `database/seed.sql` on an empty development database.
- Create a `.env` file based on `.env.example`.
- Configure the database connection and CA certificate.

### Start the API

```bash
python app.py
```

Default development address:

```text
http://127.0.0.1:5000
```

## HTTP Status Codes

| Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required or invalid credentials |
| 404 | Resource not found |
| 409 | Account already registered |
| 500 | Database operation failed |

## Security

- Hashed customer passwords
- SHA-256 session token hashing
- Seven-day session expiration
- Parameterized SQL queries
- Customer-specific data access
- SSL certificate verification
- Environment-based database credentials
- Configurable CORS origins

## Deployment

The API is deployed through Render with a cloud-hosted MySQL database provided by Aiven.

Production credentials are excluded from version control.

## Limitations

- Payment processing is not implemented.
- Shipping fees and taxes are excluded from checkout totals.
- Administrator endpoints are not included in the storefront API.

## Project

DeliMart - Supermarket E-Commerce Website

Capstone Project | Valencia College
