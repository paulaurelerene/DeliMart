
# DeliMart — Frontend

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![JSON](https://img.shields.io/badge/JSON-292929?style=for-the-badge&logo=json&logoColor=white)

## Overview

The DeliMart frontend provides a web-based supermarket
interface for browsing grocery products, filtering product
categories, and registering customer accounts.

The interface is developed using HTML5, CSS3, and vanilla
JavaScript and communicates with a Flask REST API connected
to a cloud-hosted MySQL database.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling, animations, and responsive layouts |
| JavaScript | Frontend logic and API communication |
| JSON | Data exchange between frontend and backend |
| Fetch API | HTTP requests |

## Directory Structure

```text
frontend/
├── index.html
├── products.html
├── account.html
├── cart.html
├── style.css
├── app.js
├── D-M-removebg-preview.png
├── grocery-banner.png
└── README.md
```

## Website Pages

| Page | Description |
|---|---|
| index.html | Homepage and welcome banner |
| products.html | Product catalog and category filters |
| account.html | Customer registration and login interface |
| cart.html | Billing and checkout interface |

## Features

- Dedicated supermarket homepage
- Separate product catalog page
- Responsive homepage and product catalog layouts
- Dynamic product fetching
- Product category filtering
- Customer registration interface
- Profile dropdown navigation
- Original DeliMart branding

## Product Categories

- Beverages
- Snacks
- Dairy
- Bakery
- Frozen Foods
- Fruits and Vegetables
- Meat

## API Integration

The frontend communicates with the deployed Flask REST API
using JavaScript's Fetch API.

### API Base URL

```text
https://deli-mart-api.onrender.com
```

### Implemented API Integrations

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/products | Retrieve product catalog |
| POST | /api/auth/register | Register customer accounts |

Category filtering is handled through JavaScript using
the retrieved product data.

Additional API documentation is available in the
[Backend README](../api/README.md).

## Local Setup

### Prerequisites

- Modern web browser
- Python 3 or a local development server
- Internet connection for the deployed API

### Run the Frontend

Navigate to the frontend directory:

```bash
cd frontend
```

Start a local HTTP server:

```bash
python -m http.server 8000
```

Open the following address in a web browser:

```text
http://localhost:8000
```

The deployed API must be available and configured to allow
requests from the frontend origin.

## Security

- Sensitive password logging has been removed.
- Registration requests use HTTPS and JSON.
- Database credentials are not stored in frontend files.
- Payment input fields are disabled.
- Database operations and authentication are handled
  by the backend.

## Implementation Status

- [x] Homepage design
- [x] Dedicated product catalog page
- [x] Responsive homepage and product catalog styling
- [x] Product retrieval integration
- [x] Product category filtering
- [x] Customer registration integration
- [x] Profile dropdown
- [ ] Product search integration
- [ ] Customer login integration
- [ ] Shopping cart integration
- [ ] Checkout integration
- [ ] Customer order history integration
- [ ] End-to-end website testing

## Limitations

The frontend preserves the original capstone functionality.

Search, login, shopping cart management, checkout,
and order history are not connected to the backend.

The About and Contact sections remain placeholders.

Product information is currently displayed as text-based
cards containing product names and prices.

Payment processing is not implemented.

## Development Contributions

### Original Frontend Development and Website Design

- Damani Santiago
- Remington Clyatt Woods


## Academic Project

- Institution: Valencia College
- Program: Computer Programming and Analysis
- Project: DeliMart Supermarket E-Commerce Website
- Project Type: Collaborative Capstone

## Credits

The original DeliMart logo and branding are retained
from the capstone project.

The original stylesheet includes HTML5 Boilerplate
components distributed under the MIT License.

The grocery banner is an AI-generated visual asset.

## Related Documentation

- [Main Project README](../README.md)
- [Backend Documentation](../api/README.md)
- [Database Documentation](../database/README.md)

