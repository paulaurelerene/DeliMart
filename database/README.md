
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
| shop_cart | Customer shopping carts |
| shop_sessions | Authentication sessions |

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

Sample data is intended for local development and testing only. Production credentials and customer records are excluded from the repository.

## Project

DeliMart - Supermarket E-Commerce Website

Capstone Project | Valencia College

