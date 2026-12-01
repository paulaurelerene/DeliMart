# DeliMart Database

## Overview

The DeliMart database is a relational database developed using MySQL to support a supermarket e-commerce website and inventory management system.

## Technologies

- MySQL 8
- MySQL Workbench
- Aiven Cloud
- SQL

## Database Features

- Product and category management
- Inventory tracking
- Customer management
- Order processing
- Shopping cart management
- Customer authentication
- Session management
- Employee and administrator accounts

## Database Structure

| Table | Description |
|---|---|
| categories | Product categories |
| products | Product catalog and pricing |
| inventory | Stock quantities and reorder levels |
| customers | Customer information |
| orders | Customer order records |
| orderdetails | Individual order items |
| users | Employee and administrator accounts |
| shop_accounts | Customer authentication |
| shop_cart | Legacy server-side cart records (retained for API compatibility) |
| shop_sessions | Authentication sessions |

## Current Storefront Data Flow

- Registration creates a customer record in `customers` and a linked login record in `shop_accounts`. Passwords are hashed and session tokens are stored as hashes in `shop_sessions`.
- Profile editing updates the authenticated customer's information. Email changes synchronize both customer and account email fields.
- The current browser cart is stored in session storage, not written to `shop_cart` on each click. Product and inventory data are retrieved from the API as a snapshot.
- Final order submission validates current stock and prices, locks records, inserts `orders` and `orderdetails`, and decrements `inventory` in a single transaction. Orders begin with status `Pending`; no payment is collected.
- Order history is scoped to the authenticated `CustomerID`.

No new tables or schema changes are required for the latest account and client-cart code against the supplied schema. The original `shop_cart` routes are retained for compatibility.

## Entity Relationship Diagram

![DeliMart ERD](ERD.png)

## Database Files

| File | Description |
|---|---|
| schema.sql | Database structure, constraints, and relationships |
| seed.sql | Sample supermarket products, categories, and inventory |
| ERD.png | Entity Relationship Diagram |

## Database Setup

1. Open MySQL Workbench.
2. Connect to a local MySQL server.
3. Execute `schema.sql` to create the database.
4. Execute `seed.sql` to populate the empty database with sample data.
5. Configure the API database connection.

## Security

- Primary and foreign key constraints
- Unique constraints
- Password hash storage
- Session token hash storage
- Database credentials managed separately from source code

## Development Environment

Sample data is intended for local development and testing only. The seed script uses category IDs and SKUs different from the hosted storefront dataset; align the frontend mappings or sample data before local catalog testing. Run schema and seed scripts only against a fresh development database, not the existing hosted database. Keep credentials, private certificates and real customer exports out of version control.

Live verification of registration, profile updates, order records, inventory deduction and session revocation remains pending.

## Project

DeliMart - Supermarket E-Commerce Website

Capstone Project | Valencia College

