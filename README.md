# 📱 TokoHP - E-Commerce Smartphone

Full-stack e-commerce application for selling smartphones, built with Express.js (Backend) and React + Tailwind CSS (Frontend).

## Tech Stack

**Backend:** Node.js, Express.js, MySQL, JWT, Bcrypt, Joi, Multer, Winston

**Frontend:** React, Vite, Tailwind CSS, Axios, React Router, React Hot Toast

## Features

- 🔐 Authentication (Register, Login, JWT + Refresh Token)
- 📦 Product CRUD with image upload (Admin)
- 🔍 Product catalog with search, filter, sort, pagination
- 🛒 Shopping cart
- ⚡ Buy now / direct checkout
- 📋 Order management with status tracking
- 👤 Role-based access (Admin & Customer)
- 🛡️ Security (Helmet, CORS, Rate Limiting, Input Validation)

## Getting Started

### Prerequisites

- Node.js v20.19+ or v22+
- MySQL 8.x (or XAMPP)

### Setup Database

1. Open phpMyAdmin or MySQL shell
2. Run `backend/database/schema.sql`
3. Run `backend/database/seed.sql`

### Setup Backend

```bash
cd backend
npm install
cp .env.example .env  # Edit with your database credentials
npm run dev
```

### Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

### Demo Accounts

| Role     | Email              | Password     |
|----------|--------------------|--------------|
| Admin    | admin@tokoHP.com   | Admin@123    |
| Customer | budi@email.com     | Customer@123 |

## API Endpoints

| Method | Endpoint                 | Description              | Auth      |
|--------|--------------------------|--------------------------|-----------|
| POST   | /api/auth/register       | Register                 | Public    |
| POST   | /api/auth/login          | Login                    | Public    |
| POST   | /api/auth/refresh        | Refresh token            | Public    |
| POST   | /api/auth/logout         | Logout                   | Required  |
| GET    | /api/auth/profile        | Get profile              | Required  |
| GET    | /api/products            | List products            | Public    |
| GET    | /api/products/brands     | List brands              | Public    |
| GET    | /api/products/:id        | Product detail           | Public    |
| POST   | /api/products            | Create product           | Admin     |
| PUT    | /api/products/:id        | Update product           | Admin     |
| DELETE | /api/products/:id        | Delete product           | Admin     |
| GET    | /api/cart                | Get cart                 | Customer  |
| POST   | /api/cart                | Add to cart              | Customer  |
| PUT    | /api/cart/:id            | Update cart item         | Customer  |
| DELETE | /api/cart/:id            | Remove cart item         | Customer  |
| POST   | /api/orders/checkout     | Checkout                 | Customer  |
| GET    | /api/orders              | My orders                | Customer  |
| GET    | /api/orders/:id          | Order detail             | Required  |
| GET    | /api/orders/admin/all    | All orders               | Admin     |
| PATCH  | /api/orders/:id/status   | Update order status      | Admin     |