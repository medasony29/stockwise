# StockWise – MERN Inventory Management System

StockWise is a full-stack inventory management application built using the MERN stack (MongoDB, Express.js, React.js, and Node.js). It helps users manage products, monitor stock levels, record stock movements, and view inventory analytics through a responsive dashboard.

## Features

### Dashboard
- View total products, inventory quantity, and inventory value.
- Monitor in-stock, low-stock, and out-of-stock products.
- Visualize inventory distribution by category.
- View recent stock movements.

### Product Management
- Add, view, update, and delete products.
- Store product name, SKU, category, quantity, and price.
- Search, filter, and sort products.
- Export product data as CSV.

### Inventory Management
- Monitor current stock levels.
- Record Stock In and Stock Out operations.
- Prevent stock quantities from becoming negative.
- Configure the low-stock threshold.
- Export inventory data as CSV.

### Stock Movement History
- Maintain a history of stock changes.
- Track Stock In and Stock Out transactions.
- View previous and updated quantities.
- Search and filter movement records.

## Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- Mongoose

**Database**
- MongoDB

**Development and Testing**
- Git and GitHub
- Code0 VS Code Extension
- Node.js test runner
- Browser-based testing

## Project Structure

```text
StockWise/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── test/
│   ├── utils/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
├── screenshots/
└── README.md
```

## Application Screenshots

### Dashboard

![StockWise Dashboard](screenshots/dashboard.png)

### Products

![StockWise Products](screenshots/products.png)

### Inventory

![StockWise Inventory](screenshots/inventory.png)

### Stock Movement History

![StockWise Stock History](screenshots/stock-history.png)

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB installed and running
- Git

### 1. Clone the repository

```bash
git clone https://github.com/medasony29/stockwise.git
cd stockwise
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/stockwise
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. Set up the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Endpoints

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Get all products |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

### Stock Movements

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/movements` | Get stock movement history |
| POST | `/api/movements` | Record a stock movement |

The movement API supports filtering and searching records.

## Testing

Run backend automated tests:

```bash
cd backend
npm test
```

Build the frontend:

```bash
cd frontend
npm run build
```

The project was also tested through:

- Product creation, updates, and deletion.
- Duplicate SKU and invalid input handling.
- Stock In and Stock Out operations.
- Prevention of insufficient-stock operations.
- MongoDB persistence and movement history.
- Frontend utility tests and production build.
- Browser testing of dashboard, products, inventory, and stock history.
- Responsive layout checks using browser device emulation.

## Architecture

StockWise follows a client-server architecture.

1. The React frontend provides the dashboard and inventory management interface.
2. The frontend communicates with the Express REST API.
3. Backend controllers process requests and validate input.
4. Mongoose models interact with MongoDB.
5. Stock movement records maintain a history of inventory changes.

## Known Limitations

- The application currently uses a local MongoDB connection by default.
- User authentication and role-based access control are not implemented.
- Low-stock threshold preferences are stored in browser local storage.
- The local standalone MongoDB configuration uses a fallback mechanism when database transactions are unsupported.
- Production deployment requires appropriate environment variables and CORS configuration.

## AI-Assisted Development Experience

AI development tools were used during the development process to assist with project structure, code review, implementation, and debugging. Code was independently reviewed and tested during development.

### Code0 Development Activities

The following three activities involved the Code0 VS Code extension:

**1. Initial MERN Project Structure**

- **Task:** Create the initial backend folder structure and a JavaScript React frontend using Vite.
- **How Code0 helped:** Created the backend directories, Vite React starter application, and initial project README.
- **Independent verification:** Inspected the project structure and checked the frontend production build.
- **Outcome:** Established the initial MERN project foundation.

**2. Backend Validation and Error Handling**

- **Task:** Improve backend validation, SKU handling, error responses, and CORS configuration.
- **How Code0 helped:** Assisted with SKU normalization, duplicate SKU prevention, numeric input validation, complete PUT request validation, generic server error responses, and configurable CORS origins.
- **Independent verification:** Ran the backend test suite, checked invalid inputs and duplicate SKU handling, verified API responses, and inspected MongoDB records.
- **Outcome:** Improved backend validation and error handling. The backend tests passed.

**3. Frontend Code Review**

- **Task:** Review the React frontend for code quality, maintainability, API integration, error handling, and responsive design.
- **How Code0 helped:** Inspected frontend source files and provided findings categorized by severity, with affected file names and recommended improvements.
- **Independent verification:** Reviewed the findings and checked that the working tree remained unchanged.
- **Outcome:** Received a review report identifying starter-template limitations, potential responsive-layout concerns, and branding improvements. No files were modified during this review.

Other AI-assisted development work was performed separately using Antigravity for selected implementation and testing tasks, including stock movement history, dashboard and inventory improvements, CSV export, and frontend refinements.

## Repository

GitHub: https://github.com/medasony29/stockwise

## Author

**MEDA SONY SREE**

B.Tech – Computer Science and Engineering (Data Science)