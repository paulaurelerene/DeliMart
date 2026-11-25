
# DeliMart — Supermarket E-Commerce Website

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Render](https://img.shields.io/badge/Render-000000?style=for-the-badge&logo=render&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)

## Overview

DeliMart is a full-stack supermarket e-commerce website developed as a capstone project for the Computer Programming and Analysis program at Valencia College.

The application is designed to provide an online grocery shopping experience with product browsing, customer accounts, shopping cart management, inventory tracking, and order processing.

The system integrates a Python Flask REST API with a cloud-hosted MySQL database.

## Features

### Customer Experience

- Product browsing and search
- Product category filtering
- Customer registration and login
- Customer account management
- Shopping cart management
- Checkout and order placement
- Customer order history

### Backend

- 17 REST API endpoints
- Token-based authentication
- Secure password hashing
- Session expiration
- Server-side shopping cart
- Inventory availability validation
- Transaction-based order processing
- Customer-specific data access

### Database

- Relational MySQL database
- 10 interconnected tables
- Primary and foreign key constraints
- Product and category management
- Inventory tracking and reorder levels
- Customer and employee records
- Order management
- Cloud database integration

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | REST API framework |
| MySQL | Relational database |
| MySQL Workbench | Database development and design |
| Aiven | Cloud database hosting |
| Render | Backend deployment |
| Gunicorn | Production WSGI server |
| Git and GitHub | Version control |

## System Architecture

```mermaid
flowchart TD
    A[Supermarket Website] -->|HTTP / JSON| B[Flask REST API]
    B --> C[Authentication]
    B --> D[Product Catalog]
    B --> E[Shopping Cart]
    B --> F[Order Processing]
    C --> G[(MySQL - Aiven Cloud)]
    D --> G
    E --> G
    F --> G
```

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
├── docs/
├── .gitignore
└── README.md
```

## Database Design

The database consists of 10 relational tables supporting the supermarket e-commerce system.

![DeliMart Entity Relationship Diagram](database/ERD.png)

Detailed database documentation is available in the [Database README](database/README.md).

## API Documentation

The REST API provides endpoints for customer authentication, product browsing, shopping cart management, checkout, and order processing.

Detailed endpoint descriptions, request examples, configuration, and installation instructions are available in the [API README](api/README.md).

## Local Installation

### Prerequisites

- Python 3
- MySQL 8
- Git

### Database Setup

1. Execute `database/schema.sql` on a development MySQL server.
2. Execute `database/seed.sql` to populate empty tables with sample supermarket data.

### Backend Setup

```bash
cd api
python -m venv venv
```

Activate the virtual environment and install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file based on `.env.example` and configure the database connection and SSL CA certificate.

Start the Flask application:

```bash
python app.py
```

Default development API address:

```text
http://127.0.0.1:5000
```

## Security

- Environment-based database credentials
- Password and session token hashing
- Parameterized SQL queries
- Authenticated customer endpoints
- SSL database certificate verification
- Database transaction management

Production credentials and customer records are excluded from version control.

## Project Status

- [x] Database design and implementation
- [x] REST API implementation
- [x] Cloud database integration
- [x] Backend deployment
- [x] Database documentation
- [x] API documentation
- [ ] Frontend source code integration into repository
- [ ] Website screenshots
- [ ] Complete local installation validation

## Limitations

Payment processing is not implemented. Shipping fees and taxes are excluded from checkout totals.

## Academic Project

**Institution:** Valencia College

**Program:** Computer Programming and Analysis

**Project Type:** Capstone — Collaborative Software Development

## Acknowledgments


## Development Team & Contributions

DeliMart was developed collaboratively by a team of four students as part of the Computer Programming and Analysis capstone project at Valencia College.

### Backend & Database Development
**Paul Aurele Rene & Maddisan Harris**

- MySQL database design and implementation
- Entity relationship modeling
- Python Flask REST API development
- Backend and database integration
- Customer authentication and session management
- Shopping cart and order processing
- Cloud database integration through Aiven
- API deployment through Render

### Frontend Development & Website Design
**Damani Santiago & Remington Clyatt Woods**

- Supermarket website frontend development
- Website design and visual appearance
- User interface development
- Website layout and styling
- Frontend functionality
- User experience design

### GitHub Repository Management
**Paul Aurele Rene**

- GitHub repository creation and management
- Source code organization
- Version control
- Project repository structure
- Project portfolio preparation

### Project Presentation & Technical Documentation
**Maddisan Harris**

- Technical project documentation
- Project presentation preparation
- Led and delivered the capstone presentation
- Presented the project objectives, architecture, features, and functionality





