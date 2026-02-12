# Inventra Backend API

Inventory Management System REST API built with Express, TypeORM, and PostgreSQL.

## Features

- **JWT Authentication**: Access + refresh token flow
- **Role-Based Access Control**: Admin, Manager, Warehouse Staff roles
- **Inventory Management**: Products, Categories, Warehouses
- **Stock Transactions**: Stock in/out with automatic stock updates
- **Activity Logging**: Complete audit trail
- **Swagger Documentation**: Interactive API docs at `/api-docs`
- **TypeScript**: Fully typed codebase

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **ORM**: TypeORM
- **Database**: PostgreSQL (Supabase)
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: class-validator, class-transformer
- **Documentation**: Swagger (swagger-jsdoc, swagger-ui-express)

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (Supabase)

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your database credentials
```

### Environment Variables

```env
PORT=8000
NODE_ENV=development

# Database (Supabase)
DATABASE_URL=postgresql://postgres:password@host:6543/postgres?pgbouncer=true

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
```

### Running the Server

```bash
# Development mode with auto-reload
npm run dev

# Build for production
npm run build

# Run production server
npm start
```

The API will be available at `http://localhost:8000`

## API Documentation

Interactive Swagger documentation is available at: `http://localhost:8000/api-docs`

## API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | Public |
| POST | `/login` | Login (returns tokens) | Public |
| POST | `/refresh` | Refresh access token | Public |
| POST | `/logout` | Logout (revoke token) | Public |
| GET | `/me` | Get current user | Protected |

### Categories (`/api/categories`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List all categories | Protected |
| GET | `/tree` | Get category tree | Protected |
| GET | `/:id` | Get category by ID | Protected |
| POST | `/` | Create category | Admin/Manager |
| PUT | `/:id` | Update category | Admin/Manager |
| DELETE | `/:id` | Delete category | Admin/Manager |

### Products (`/api/products`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List products (with filters) | Protected |
| GET | `/low-stock` | Get low stock products | Protected |
| GET | `/:id` | Get product by ID | Protected |
| POST | `/` | Create product | Admin/Manager |
| PUT | `/:id` | Update product | Admin/Manager |
| DELETE | `/:id` | Delete product | Admin/Manager |

### Warehouses (`/api/warehouses`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List warehouses | Protected |
| GET | `/:id` | Get warehouse by ID | Protected |
| POST | `/` | Create warehouse | Admin |
| PUT | `/:id` | Update warehouse | Admin |
| DELETE | `/:id` | Delete warehouse | Admin |

### Transactions (`/api/transactions`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List transactions | Protected |
| GET | `/recent` | Get recent transactions | Protected |
| GET | `/:id` | Get transaction with lines | Protected |
| POST | `/stock-in` | Create stock-in transaction | Protected |
| POST | `/stock-out` | Create stock-out transaction | Protected |
| DELETE | `/:id` | Delete transaction (draft only) | Protected |

### Dashboard (`/api/dashboard`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/overview` | Get dashboard overview | Protected |
| GET | `/recent-transactions` | Get recent transactions | Protected |
| GET | `/low-stock` | Get low stock items | Protected |
| GET | `/activity-log` | Get activity logs | Protected |

### Activity Logs (`/api/activity-logs`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List activity logs | Admin |
| GET | `/:id` | Get log by ID | Admin |

## User Roles

- **admin**: Full access to all resources
- **manager**: Can manage categories, products, and create transactions
- **warehouse_staff**: Can view resources and create transactions

## Testing with cURL

### Register Admin
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@inventra.local","password":"admin123","displayName":"Admin","role":"admin"}'
```

### Login
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@inventra.local","password":"admin123"}'
```

### Access Protected Endpoint
```bash
curl -X GET http://localhost:8000/api/categories \
  -H "Authorization: Bearer <access_token>"
```

### Create Category
```bash
curl -X POST http://localhost:8000/api/categories \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Electronics","slug":"electronics","description":"Electronic devices"}'
```

## Project Structure

```
inventra-backend/
├── src/
│   ├── config/           # Database, Swagger config
│   ├── entities/         # TypeORM entities
│   ├── middleware/       # Auth, validation, error handling
│   ├── types/           # TypeScript types, enums
│   ├── utils/           # Helper functions
│   ├── routes/          # API routes
│   ├── controllers/      # Request handlers
│   ├── services/        # Business logic
│   ├── dto/             # Data transfer objects
│   ├── app.ts           # Express app setup
│   └── server.ts        # Entry point
├── .env
├── .env.example
├── nodemon.json
├── package.json
├── tsconfig.json
└── README.md
```

## License

ISC
