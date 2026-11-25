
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

DeliMart is a supermarket e-commerce website developed
as a collaborative capstone project at Valencia College
within the Computer Programming and Analysis program.

The project demonstrates full-stack application development,
relational database design, REST API development, frontend
integration, and cloud-based deployment.

The application consists of a web-based supermarket
interface, a Flask REST API, and a cloud-hosted MySQL
relational database.

## Website Preview

### Homepage

![DeliMart Homepage](docs/screenshots/homepage.jpeg)

### Product Catalog

![DeliMart Product Catalog](docs/screenshots/products.jpeg)

## Project Objectives

- Design and implement a relational database.
- Develop a RESTful backend API.
- Integrate frontend and backend components.
- Implement customer authentication and session management.
- Support shopping cart and order management operations.
- Deploy backend services using cloud infrastructure.
- Demonstrate collaborative software development.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend logic and API communication |
| JSON | Data exchange |
| Python | Backend programming |
| Flask | REST API framework |
| MySQL | Relational database management |
| Aiven | Cloud database hosting |
| Render | Backend API deployment |
| Gunicorn | Production WSGI server |
| GitHub | Version control and project collaboration |

## System Architecture

```mermaid
flowchart TD
    A[Customer Web Browser]
    B[HTML CSS JavaScript Frontend]
    C[Flask REST API]
    D[MySQL Database - Aiven]

    A <--> B
    B <-->|HTTPS / JSON| C
    C <-->|SQL / TLS| D

    subgraph Render Cloud Hosting
        C
    end
```

## Repository Structure

```text
DeliMart/
├── api/
│   ├── app.py
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
│
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   ├── ERD.png
│   └── README.md
│
├── frontend/
│   ├── index.html
│   ├── products.html
│   ├── account.html
│   ├── cart.html
│   ├── style.css
│   ├── app.js
│   ├── D-M-removebg-preview.png
│   ├── grocery-banner.png
│   └── README.md
│
├── docs/
│   └── screenshots/
│       ├── homepage.jpeg
│       └── products.jpeg
│
├── .gitignore
└── README.md
```

## Database Design

The MySQL database consists of ten relational tables
supporting product catalog management, inventory,
customer accounts, authentication, shopping carts,
and order processing.

| Table | Purpose |
|---|---|
| categories | Product category management |
| customers | Customer information |
| inventory | Product inventory records |
| orderdetails | Individual order items |
| orders | Customer orders |
| products | Product catalog |
| shop_accounts | Storefront customer accounts |
| shop_cart | Customer shopping cart records |
| shop_sessions | Authentication sessions |
| users | Internal user records |

### Entity Relationship Diagram

![DeliMart Database ERD](database/ERD.png)

Additional information is available in the
[Database Documentation](database/README.md).

## REST API

The backend is developed using Python and Flask
and is deployed through Render.

### API Base URL

https://deli-mart-api.onrender.com

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | API root |
| GET | /api/categories | Retrieve categories |
| GET | /api/products | Retrieve products |
| GET | /api/products/{product_id} | Retrieve a specific product |
| POST | /api/auth/register | Register a customer |
| POST | /api/auth/login | Authenticate a customer |
| POST | /api/auth/logout | End an authentication session |
| GET | /api/me | Retrieve account information |
| PATCH | /api/me | Update account information |
| GET | /api/cart | Retrieve shopping cart |
| POST | /api/cart/items | Add a cart item |
| PATCH | /api/cart/items/{product_id} | Update a cart item |
| DELETE | /api/cart/items/{product_id} | Remove a cart item |
| POST | /api/checkout/quote | Generate an order quote |
| POST | /api/orders | Create an order |
| GET | /api/my/orders | Retrieve customer orders |
| GET | /api/my/orders/{order_id} | Retrieve order details |

For configuration and endpoint details, refer to the
[Backend Documentation](api/README.md).

## Cloud Infrastructure

| Service | Responsibility |
|---|---|
| Render | Flask REST API hosting |
| Aiven | Managed MySQL database hosting |
| GitHub | Source code management |

The backend connects to the cloud database using
environment-based configuration.

Sensitive database configuration is intended to remain
outside the source code repository.

## Implementation Status

| Feature | Backend | Frontend |
|---|---|---|
| Product catalog | Implemented | Integrated |
| Product categories | Implemented | Client-side filtering |
| Customer registration | Implemented | Integrated |
| Customer login | Implemented | Interface only |
| Account management | Implemented | Not integrated |
| Shopping cart | Implemented | Not integrated |
| Checkout quote | Implemented | Not integrated |
| Order creation | Implemented | Not integrated |
| Order history | Implemented | Not integrated |
| Product search | Not implemented | Interface only |
| Payment processing | Not implemented | Disabled |

The frontend retains the original capstone functionality.
The existence of a backend endpoint does not imply that
the corresponding frontend feature is fully integrated.

## Getting Started

### Prerequisites

- Modern web browser
- Python 3
- Internet connection for API communication

### Obtain the Project

The repository can be cloned through GitHub or
downloaded as a ZIP archive.

### Run the Frontend

Navigate to the frontend directory:

```bash
cd frontend
```

Start a local development server:

```bash
python -m http.server 8000
```

Open the following address in a web browser:

```text
http://localhost:8000
```

The deployed backend must be available and configured
to permit requests from the frontend origin.

### Backend and Database Setup

- [Backend Setup Instructions](api/README.md)
- [Database Setup Instructions](database/README.md)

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

Following the original capstone development, Paul Aurele
Rene consolidated the project into a structured
professional portfolio repository.

Refinements include:

- Repository organization
- Source code cleanup
- Homepage visual redesign
- Dedicated product catalog page
- Responsive styling
- Security-oriented frontend cleanup
- Technical documentation
- Website screenshots

The original team contributions and application
functionality are preserved.

## Security Practices

- Environment-based database configuration
- Password hashing
- Token-based session management
- Parameterized SQL queries
- HTTPS API communication
- Sensitive configuration exclusion
- Removal of sensitive password logging
- Disabled payment input fields

## Project Limitations

DeliMart is an academic software development project
and is not intended for production commercial use.

Several frontend interfaces remain incomplete,
including customer login, shopping cart management,
product search, checkout, and order history.

The About and Contact sections remain placeholders.

Payment processing is not implemented.
Checkout operations do not include shipping or
tax calculations.

Real payment information should not be entered
into the application.

## Academic Information

| Item | Details |
|---|---|
| Institution | Valencia College |
| Program | Computer Programming and Analysis |
| Project | DeliMart Supermarket E-Commerce Website |
| Project Type | Collaborative Capstone |
| Location | Orlando, Florida, United States |

## Credits

The original DeliMart branding and logo are retained
from the capstone project.

The frontend stylesheet incorporates HTML5 Boilerplate
components distributed under the MIT License.

The grocery banner is an AI-generated visual asset
created during the post-capstone visual refinements.

## Documentation

- [Frontend Documentation](frontend/README.md)
- [Backend Documentation](api/README.md)
- [Database Documentation](database/README.md)
