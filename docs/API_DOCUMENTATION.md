# Inventra Backend API Documentation

**Version:** 1.2.0
**Base URL:** `http://localhost:8000/api`
**Documentation:** Swagger UI available at `/api-docs`
**Last Updated:** 2026-02-19

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication & Authorization](#authentication--authorization)
3. [API Response Format](#api-response-format)
4. [Error Handling](#error-handling)
5. [Pagination](#pagination)
6. [API Endpoints](#api-endpoints)
   - [Authentication](#1-authentication)
   - [Categories](#2-categories)
   - [Products](#3-products)
   - [Warehouses](#4-warehouses)
   - [Transactions](#5-transactions)
   - [Activity Logs](#6-activity-logs)
   - [Dashboard](#7-dashboard)
   - [Health Check](#8-health-check)
6. [Security Analysis](#security-analysis)
7. [API Design Recommendations](#api-design-recommendations)

---

## Overview

The Inventra Backend API is a RESTful API built with Express.js, TypeORM, and PostgreSQL. It provides comprehensive inventory management functionality including product catalog, warehouse management, stock transactions, and user authentication.

### Tech Stack

| Component | Technology |
|-----------|------------|
| Framework | Express.js |
| Language | TypeScript |
| Database | PostgreSQL |
| ORM | TypeORM |
| Authentication | JWT (JSON Web Tokens) |
| Validation | class-validator |
| Documentation | Swagger/OpenAPI |

---

## Authentication & Authorization

### JWT Implementation

The API uses **JWT (JSON Web Token)** for authentication with the following characteristics:

| Token Type | Expiration | Purpose |
|------------|------------|---------|
| Access Token | 15 minutes | Short-lived token for API requests |
| Refresh Token | 7 days | Long-lived token for obtaining new access tokens |

### Token Structure

```typescript
interface JwtPayload {
  id: string;          // User UUID
  email: string;       // User email
  role: string;        // User role (ADMIN, MANAGER, WAREHOUSE_STAFF)
  profileId?: string;  // User profile UUID
}
```

### Authentication Flow

```
┌─────────┐                ┌─────────────┐                ┌──────────────┐
│ Client  │                │   Backend   │                │   Database   │
└────┬────┘                └──────┬──────┘                └──────┬───────┘
     │                            │                              │
     │ POST /login                 │                              │
     │ {email, password}           │                              │
     ├───────────────────────────> │                              │
     │                            │ Verify credentials           │
     │                            ├─────────────────────────────> │
     │                            │                              │
     │                            │ User data                    │
     │                            │<─────────────────────────────┤
     │                            │                              │
     │ {accessToken,              │                              │
     │  refreshToken,             │                              │
     │  user}                     │                              │
     │<───────────────────────────┤                              │
     │                            │                              │
     │ GET /api/categories        │                              │
     │ Authorization: Bearer {at} │                              │
     ├───────────────────────────> │                              │
     │                            │ Verify JWT                   │
     │                            │ Attach user to req           │
     │                            │ Return categories            │
     │                            │<─────────────────────────────┤
     │                            │                              │
```

### Authorization Middleware

| Middleware | Purpose |
|------------|---------|
| `authMiddleware` | Requires valid JWT token, attaches user to request |
| `optionalAuthMiddleware` | Attaches user if token valid, but doesn't require it |
| `requireRole(...roles)` | Requires user to have one of the specified roles |
| `requireAdmin` | Requires ADMIN role |
| `requireAdminOrManager` | Requires ADMIN or MANAGER role |
| `requireOwnerOrAdmin` | Requires resource owner or ADMIN role |

### Password Verification (Updated: v1.2.0)

**Security Fix Implemented (2026-02-19):**

The API now properly verifies passwords during login. Previously, the login endpoint did not validate passwords, creating a critical security vulnerability where any password would work for existing users.

**Current Behavior:**
- Passwords are hashed using `bcrypt` (10 salt rounds) before storage
- Login endpoint verifies passwords using `bcrypt.compare()`
- Returns `401 Unauthorized` for incorrect passwords
- Returns `401 Unauthorized` for non-existent emails

**Password Storage:**
| Field | Type | Description |
|-------|------|-------------|
| `passwordHash` | `VARCHAR(255)` nullable | BCrypt hashed password |
| `authUserId` | `VARCHAR` nullable | Reference to external auth (Supabase) |

**Database Schema Update:**
```sql
-- Migration: Add password_hash column to profiles table
ALTER TABLE profiles ADD COLUMN password_hash VARCHAR(255);
```

**Default Admin Credentials (for development):**
```
Email: admin@inventra.local
Password: admin123
```

⚠️ **Important:** Change default admin password in production!

### User Roles

| Role | Permissions |
|------|-------------|
| **ADMIN** | Full access to all resources including user management and activity logs |
| **MANAGER** | Can manage categories, products, warehouses, and transactions |
| **WAREHOUSE_STAFF** | Can view inventory and process stock transactions |

---

## API Response Format

### Success Response (Single Item)

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
```

### Success Response (Paginated List)

**Standard response format for all GET endpoints that return lists:**

```json
{
  "success": true,
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

**Meta Object Properties:**
| Property | Type | Description |
|----------|------|-------------|
| page | number | Current page number (1-based) |
| limit | number | Number of items per page |
| total | number | Total number of items |
| totalPages | number | Total number of pages |

### Error Response

```json
{
  "success": false,
  "error": "Error message",
  "errors": {
    "field1": ["Error message 1", "Error message 2"]
  }
}
```

---

## Error Handling

| HTTP Status | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation errors) |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 409 | Conflict (duplicate resource) |
| 500 | Internal Server Error |

---

## Pagination

All list endpoints support pagination for efficient data retrieval.

### Standard Pagination Parameters

| Parameter | Type | Default | Constraints | Description |
|-----------|------|---------|-------------|-------------|
| page | number | 1 | min: 1 | Current page number (1-based) |
| limit | number | 10 | min: 1, max: 100 | Number of items per page |

### Example Usage

```bash
# Get first page of categories (10 items)
GET /api/categories?page=1&limit=10

# Get second page of products (20 items)
GET /api/products?page=2&limit=20

# Get first page of warehouses (50 items)
GET /api/warehouses?page=1&limit=50
```

### Pagination Response

All paginated endpoints return a `meta` object:

```json
{
  "success": true,
  "data": [...],
  "meta": {
    "page": 2,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

### Calculating Total Pages

```
totalPages = Math.ceil(total / limit)
```

Example: 25 total items with limit 10 → 3 pages

---

## API Endpoints

### 1. Authentication

#### 1.1 Register User

```http
POST /api/auth/register
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "displayName": "John Doe",
  "role": "MANAGER",
  "phoneNumber": "+628123456789"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "displayName": "John Doe",
    "role": "MANAGER"
  }
}
```

**Authentication:** Not Required

---

#### 1.2 Login

```http
POST /api/auth/login
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
    },
    "profile": {
      "id": "uuid",
      "email": "user@example.com",
      "displayName": "John Doe",
      "role": "MANAGER",
      "phoneNumber": "+628123456789",
      "avatarUrl": null,
      "isActive": true
    }
  }
}
```

**Authentication:** Not Required

---

#### 1.3 Refresh Token

```http
POST /api/auth/refresh
Content-Type: application/json
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
    }
  }
}
```

**Authentication:** Not Required

---

#### 1.4 Logout

```http
POST /api/auth/logout
Content-Type: application/json
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Authentication:** Not Required (but token is blacklisted)

---

#### 1.5 Get Current User

```http
GET /api/auth/me
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "displayName": "John Doe",
    "role": "MANAGER",
    "profile": {
      "id": "uuid",
      "phoneNumber": "+628123456789"
    }
  }
}
```

**Authentication:** Required

---

### 2. Categories

#### 2.1 Get All Categories (Paginated)

```http
GET /api/categories?page={number}&limit={number}&search={query}&parentId={uuid}
Authorization: Bearer {accessToken}
```

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | number | No | 1 | Page number (min: 1) |
| limit | number | No | 10 | Items per page (min: 1, max: 100) |
| search | string | No | - | Search by name or slug |
| parentId | string | No | - | Filter by parent category |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Electronics",
      "slug": "electronics",
      "description": "Electronic products",
      "imageUrl": "https://...",
      "parentId": null,
      "parent": null,
      "createdAt": "2026-01-01T00:00:00.000Z",
      "updatedAt": "2026-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 2,
    "totalPages": 1
  }
}
```

**Authentication:** Required

---

#### 2.2 Get Category Tree

```http
GET /api/categories/tree
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Electronics",
      "slug": "electronics",
      "children": [
        {
          "id": "uuid",
          "name": "Laptops",
          "slug": "laptops",
          "children": []
        }
      ]
    }
  ]
}
```

**Authentication:** Required

---

#### 2.3 Get Category by ID

```http
GET /api/categories/{id}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Electronics",
    "slug": "electronics",
    "description": "Electronic products",
    "imageUrl": "https://...",
    "parentId": null,
    "parent": null,
    "children": [],
    "productCount": 15,
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  }
}
```

**Authentication:** Required

---

#### 2.4 Create Category

```http
POST /api/categories
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Laptops",
  "slug": "laptops",
  "description": "Laptop computers",
  "imageUrl": "https://...",
  "parentId": "parent-uuid"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Category created successfully",
  "data": {
    "id": "uuid",
    "name": "Laptops",
    "slug": "laptops",
    "description": "Laptop computers",
    "imageUrl": "https://...",
    "parentId": "parent-uuid"
  }
}
```

**Authentication:** Required (ADMIN or MANAGER)

---

#### 2.5 Update Category

```http
PUT /api/categories/{id}
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Laptops",
  "slug": "laptops",
  "description": "Updated description",
  "imageUrl": "https://...",
  "parentId": "parent-uuid"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Category updated successfully",
  "data": { ... }
}
```

**Authentication:** Required (ADMIN or MANAGER)

---

#### 2.6 Delete Category

```http
DELETE /api/categories/{id}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Category deleted successfully"
}
```

**Authentication:** Required (ADMIN or MANAGER)

**Constraints:** Cannot delete categories with child categories or associated products.

---

### 3. Products

#### 3.1 Get All Products (Paginated)

```http
GET /api/products?page={number}&limit={number}&search={query}&categoryId={uuid}&status={status}&sortBy={field}&sortOrder={asc|desc}
Authorization: Bearer {accessToken}
```

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | number | No | 1 | Page number (min: 1) |
| limit | number | No | 10 | Items per page (min: 1, max: 100) |
| search | string | No | - | Search by name, SKU, or barcode |
| categoryId | string | No | - | Filter by category |
| status | string | No | - | Filter by status (active, inactive, discontinued) |
| sortBy | string | No | createdAt | Sort field (name, sku, unitPrice, createdAt, etc.) |
| sortOrder | string | No | DESC | Sort direction (ASC, DESC) |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "MacBook Pro",
      "sku": "APPLE-MBP-14",
      "barcode": "1234567890123",
      "description": "Apple laptop",
      "unitPrice": "1999.99",
      "status": "active",
      "imageUrl": null,
      "lowStockThreshold": 10,
      "categoryId": "uuid",
      "category": {
        "id": "uuid",
        "name": "Laptops",
        "slug": "laptops"
      },
      "createdAt": "2026-01-01T00:00:00.000Z",
      "updatedAt": "2026-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

**Authentication:** Required

---

#### 3.2 Get Low Stock Products

```http
GET /api/products/low-stock?warehouseId={uuid}&threshold={number}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "MacBook Pro",
      "sku": "APPLE-MBP-14",
      "currentStock": 5,
      "lowStockThreshold": 10
    }
  ]
}
```

**Authentication:** Required

---

#### 3.3 Get Product by ID

```http
GET /api/products/{id}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "MacBook Pro",
    "sku": "APPLE-MBP-14",
    "barcode": "1234567890123",
    "description": "Apple laptop",
    "price": 1999.99,
    "cost": 1499.99,
    "imageUrl": "https://...",
    "categoryId": "uuid",
    "category": { ... },
    "status": "ACTIVE",
    "lowStockThreshold": 10,
    "stockByWarehouse": [
      {
        "warehouseId": "uuid",
        "warehouseName": "Main Warehouse",
        "quantity": 25
      }
    ],
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  }
}
```

**Authentication:** Required

---

#### 3.4 Create Product

```http
POST /api/products
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "MacBook Pro",
  "sku": "APPLE-MBP-14",
  "barcode": "1234567890123",
  "description": "Apple laptop",
  "unitPrice": 1999.99,
  "imageUrl": "https://...",
  "categoryId": "uuid",
  "status": "active",
  "lowStockThreshold": 10
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": { ... }
}
```

**Authentication:** Required (ADMIN or MANAGER)

---

#### 3.5 Update Product

```http
PUT /api/products/{id}
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request Body:** Same as Create Product (all fields optional)

**Response (200):**
```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": { ... }
}
```

**Authentication:** Required (ADMIN or MANAGER)

---

#### 3.6 Delete Product

```http
DELETE /api/products/{id}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

**Authentication:** Required (ADMIN or MANAGER)

---

### 4. Warehouses

#### 4.1 Get All Warehouses (Paginated)

```http
GET /api/warehouses?page={number}&limit={number}&search={query}&city={string}&state={string}&isActive={boolean}
Authorization: Bearer {accessToken}
```

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | number | No | 1 | Page number (min: 1) |
| limit | number | No | 10 | Items per page (min: 1, max: 100) |
| search | string | No | - | Search by name, code, or address |
| city | string | No | - | Filter by city |
| state | string | No | - | Filter by state/province |
| isActive | boolean | No | - | Filter by active status |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Main Warehouse",
      "code": "WH-001",
      "address": "123 Main St",
      "city": "Jakarta",
      "state": "DKI Jakarta",
      "postalCode": "12345",
      "country": "Indonesia",
      "isActive": true,
      "managerId": "uuid",
      "manager": {
        "id": "uuid",
        "displayName": "John Doe"
      },
      "createdAt": "2026-01-01T00:00:00.000Z",
      "updatedAt": "2026-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "totalPages": 1
  }
}
```

**Authentication:** Required

---

#### 4.2 Get Warehouse by ID

```http
GET /api/warehouses/{id}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Main Warehouse",
    "code": "WH-001",
    "address": "123 Main St",
    "city": "Jakarta",
    "state": "DKI Jakarta",
    "postalCode": "12345",
    "country": "Indonesia",
    "isActive": true,
    "managerId": "uuid",
    "manager": { ... },
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  }
}
```

**Authentication:** Required

---

#### 4.3 Create Warehouse

```http
POST /api/warehouses
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Main Warehouse",
  "code": "WH-001",
  "address": "123 Main St",
  "city": "Jakarta",
  "state": "DKI Jakarta",
  "postalCode": "12345",
  "country": "Indonesia",
  "managerId": "uuid",
  "isActive": true
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Warehouse created successfully",
  "data": { ... }
}
```

**Authentication:** Required (ADMIN only)

---

#### 4.4 Update Warehouse

```http
PUT /api/warehouses/{id}
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request Body:** Same as Create Warehouse (all fields optional)
```json
{
  "name": "Updated Warehouse Name",
  "city": "Bandung",
  "isActive": false
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Warehouse updated successfully",
  "data": { ... }
}
```

**Authentication:** Required (ADMIN only)

---

#### 4.5 Delete Warehouse

```http
DELETE /api/warehouses/{id}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Warehouse deleted successfully"
}
```

**Authentication:** Required (ADMIN only)

---

### 5. Transactions

#### 5.1 Get All Transactions (Paginated)

```http
GET /api/transactions?page={number}&limit={number}&type={type}&status={status}&warehouseId={uuid}&startDate={date}&endDate={date}
Authorization: Bearer {accessToken}
```

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | number | No | 1 | Page number (min: 1) |
| limit | number | No | 10 | Items per page (min: 1, max: 100) |
| type | string | No | - | STOCK_IN, STOCK_OUT, TRANSFER, ADJUSTMENT |
| status | string | No | - | DRAFT, PENDING, COMPLETED, CANCELLED |
| warehouseId | string | No | - | Filter by warehouse |
| startDate | string | No | - | ISO date string (YYYY-MM-DD) |
| endDate | string | No | - | ISO date string (YYYY-MM-DD) |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "transactionNumber": "TXN-2026-0001",
      "type": "stock_in",
      "status": "draft",
      "warehouseId": "uuid",
      "warehouse": {
        "id": "uuid",
        "name": "Main Warehouse"
      },
      "transactionDate": "2026-01-15",
      "notes": "Stock replenishment",
      "createdById": "uuid",
      "createdBy": {
        "id": "uuid",
        "displayName": "John Doe"
      },
      "lines": [
        {
          "id": "uuid",
          "productId": "uuid",
          "product": {
            "id": "uuid",
            "name": "Product A",
            "sku": "PROD-001"
          },
          "lineNumber": 1,
          "quantity": 10,
          "unitCost": "500.00",
          "totalCost": "5000.00"
        }
      ],
      "createdAt": "2026-01-15T00:00:00.000Z",
      "updatedAt": "2026-01-15T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

**Authentication:** Required

---

#### 5.2 Get Recent Transactions

```http
GET /api/transactions/recent?limit={number}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": [ ... ]
}
```

**Authentication:** Required

---

#### 5.3 Get Transaction by ID

```http
GET /api/transactions/{id}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": { ... }
}
```

**Authentication:** Required

---

#### 5.4 Create Stock In Transaction

```http
POST /api/transactions/stock-in
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request Body:**
```json
{
  "warehouseId": "uuid",
  "transactionDate": "2025-01-15T00:00:00.000Z",
  "notes": "Stock replenishment",
  "items": [
    {
      "productId": "uuid",
      "quantity": 10,
      "unitCost": 500.00
    }
  ]
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Stock in transaction created successfully",
  "data": { ... }
}
```

**Authentication:** Required

---

#### 5.5 Create Stock Out Transaction

```http
POST /api/transactions/stock-out
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request Body:** Same as Stock In

**Response (201):**
```json
{
  "success": true,
  "message": "Stock out transaction created successfully",
  "data": { ... }
}
```

**Authentication:** Required

---

#### 5.6 Delete Transaction (Draft Only)

```http
DELETE /api/transactions/{id}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Transaction deleted successfully"
}
```

**Authentication:** Required

**Constraints:** Can only delete transactions with DRAFT status.

---

### 6. Activity Logs

#### 6.1 Get Activity Logs

```http
GET /api/activity-logs?page={number}&limit={number}&userId={uuid}&action={action}&entity={type}&startDate={date}&endDate={date}
Authorization: Bearer {accessToken}
```

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | number | No | 1 | Page number |
| limit | number | No | 10 | Items per page |
| userId | string | No | - | Filter by user |
| action | string | No | - | Filter by action (CREATE, UPDATE, DELETE, etc.) |
| entity | string | No | - | Filter by entity type |
| startDate | string | No | - | ISO date string (YYYY-MM-DD) |
| endDate | string | No | - | ISO date string (YYYY-MM-DD) |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "action": "CREATE",
      "entity": "Product",
      "recordId": "uuid",
      "oldValues": null,
      "newValues": {
        "name": "MacBook Pro"
      },
      "ipAddress": "192.168.1.1",
      "userAgent": "Mozilla/5.0...",
      "createdAt": "2026-01-15T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 500,
    "totalPages": 50
  }
}
```

**Authentication:** Required (ADMIN only)

---

#### 6.2 Get Activity Log by ID

```http
GET /api/activity-logs/{id}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": { ... }
}
```

**Authentication:** Required (ADMIN only)

---

### 7. Dashboard

#### 7.1 Get Dashboard Overview

```http
GET /api/dashboard/overview?warehouseId={uuid}&startDate={date}&endDate={date}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalProducts": 150,
    "totalCategories": 25,
    "totalWarehouses": 3,
    "lowStockProducts": 12,
    "totalStockValue": 500000.00,
    "transactionsThisMonth": 45,
    "recentActivities": [ ... ]
  }
}
```

**Authentication:** Required

---

#### 7.2 Get Recent Transactions

```http
GET /api/dashboard/recent-transactions?limit={number}&warehouseId={uuid}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": [ ... ]
}
```

**Authentication:** Required

---

#### 7.3 Get Low Stock Items

```http
GET /api/dashboard/low-stock?warehouseId={uuid}&threshold={number}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": [ ... ]
}
```

**Authentication:** Required

---

#### 7.4 Get Recent Activity

```http
GET /api/dashboard/activity-log?limit={number}
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": [ ... ]
}
```

**Authentication:** Required

---

### 8. Health Check

#### 8.1 Health Check

```http
GET /api/health
```

**Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2025-01-15T00:00:00.000Z"
}
```

**Authentication:** Not Required

---

## Security Analysis

### JWT Implementation Review

#### ✅ Strengths

1. **Proper Token Structure**
   - Separate access and refresh tokens
   - Appropriate expiration times (15min for access, 7 days for refresh)
   - Contains user identification and role information
   - **NEW:** Refresh tokens include unique `jti` (JWT ID) claim to prevent collisions

2. **Secure Token Handling**
   - Uses Bearer token authentication standard
   - Tokens verified on every protected request
   - Refresh token blacklisting on logout
   - **NEW:** Refresh token rotation implemented (new token issued on each refresh)

3. **Role-Based Access Control**
   - Clear role hierarchy (ADMIN, MANAGER, WAREHOUSE_STAFF)
   - Middleware-based authorization checks
   - Resource-level permissions

4. **Middleware Chain**
   - `authMiddleware` validates JWT and attaches user to request
   - `requireRole` validates user permissions
   - Proper error responses for unauthorized/forbidden access

5. **Password Verification** ✅ **NEW (v1.2.0)**
   - Passwords hashed using BCrypt (10 salt rounds)
   - Password verification implemented in login endpoint
   - Returns 401 for invalid credentials (security fix)
   - Password hash stored securely in database

#### ⚠️ Recommendations

1. **Token Storage Warning**
   - **Current Implementation:** JWT_SECRET uses default fallback value
   - **Recommendation:** Always use strong, environment-specific secrets in production
   - **Action:** Ensure JWT_SECRET is set in production environment

2. **Refresh Token Security**
   - **Current:** Refresh tokens stored in database without additional encryption
   - **Recommendation:** Consider storing hashed refresh tokens instead of plaintext
   - **Rationale:** Adds an extra layer of security if database is compromised

3. **Rate Limiting**
   - **Current:** No rate limiting on auth endpoints
   - **Recommendation:** Implement rate limiting for `/login` and `/refresh` endpoints
   - **Rationale:** Prevents brute force attacks on authentication

4. **Account Lockout**
   - **Current:** No account lockout after failed login attempts
   - **Recommendation:** Implement progressive delays or temporary lockout
   - **Rationale:** Protects against automated password guessing

5. **HTTPS Only**
   - **Current:** No enforcement of HTTPS-only cookies or secure flag
   - **Recommendation:** Enforce HTTPS in production
   - **Rationale:** Prevents token interception over unencrypted connections

6. **Password Strength Requirements**
   - **Current:** Minimal validation (minLength: 6)
   - **Recommendation:** Implement stronger password policies
   - **Rationale:** Reduces risk of compromised credentials

### API Design Compliance

#### ✅ JWT Best Practices Followed

| Practice | Status | Notes |
|----------|--------|-------|
| Bearer token authentication | ✅ | Standard `Authorization: Bearer <token>` header |
| Short-lived access tokens | ✅ | 15-minute expiration |
| Long-lived refresh tokens | ✅ | 7-day expiration |
| Token verification middleware | ✅ | `authMiddleware` validates all requests |
| Role-based authorization | ✅ | `requireRole`, `requireAdmin`, `requireAdminOrManager` |
| Logout token invalidation | ✅ | Refresh token blacklisting |

#### ⚠️ Areas for Improvement

| Area | Status | Recommendation |
|------|--------|----------------|
| Rate limiting | ❌ Not implemented | Add rate limiting middleware |
| Token rotation | ❌ Not implemented | Issue new refresh tokens on refresh |
| Password strength validation | ⚠️ Basic | Add stronger password requirements |
| Account lockout | ❌ Not implemented | Add after failed login attempts |
| CSRF protection | ⚠️ Partial | Consider CSRF tokens for state-changing operations |
| API versioning | ❌ Not implemented | Add versioning to routes (e.g., `/api/v1/`) |

---

## API Design Recommendations

### 1. Add User Management Endpoints

Currently missing endpoints for user management (CRUD operations):

```http
GET    /api/users          # List all users (ADMIN only)
GET    /api/users/{id}     # Get user by ID
POST   /api/users          # Create user (ADMIN only)
PUT    /api/users/{id}     # Update user (ADMIN only)
DELETE /api/users/{id}     # Delete user (ADMIN only)
PATCH  /api/users/{id}/status  # Activate/deactivate user
```

### 2. Add Password Change Endpoint

```http
POST /api/auth/change-password
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "currentPassword": "oldpass",
  "newPassword": "newpass"
}
```

### 3. Implement Token Refresh Rotation

```typescript
// Recommended: On refresh, issue new access AND new refresh token
{
  "accessToken": "new-access-token",
  "refreshToken": "new-refresh-token"  // New token, not the same one
}
```

### 4. Add Rate Limiting

```typescript
// Example: rate-limiter middleware
import rateLimit from 'express-rate-limit';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: 'Too many login attempts, please try again later'
});

router.post('/login', loginLimiter, authController.login);
```

### 5. Add API Versioning

```
/api/v1/auth/login
/api/v1/categories
/api/v2/categories  # Future version with breaking changes
```

### 6. Add Pagination Links (Future Enhancement)

Currently, pagination metadata includes `page`, `limit`, `total`, and `totalPages`. Consider adding HATEOAS links for better API navigation:

```json
{
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10,
    "links": {
      "self": "/api/products?page=1&limit=10",
      "first": "/api/products?page=1&limit=10",
      "last": "/api/products?page=10&limit=10",
      "next": "/api/products?page=2&limit=10",
      "prev": null
    }
  }
}
```

### 7. Add Request ID Middleware

For better debugging and tracing:

```typescript
import { v4 as uuidv4 } from 'uuid';

export function requestIdMiddleware(req, res, next) {
  req.id = req.headers['x-request-id'] || uuidv4();
  res.setHeader('X-Request-ID', req.id);
  next();
}
```

### 8. Add Audit Logging Enhancement

Track who changed what and when:

```typescript
// Consider adding to each protected endpoint
{
  "audited": {
    "createdAt": "2025-01-15T00:00:00.000Z",
    "createdBy": {
      "id": "uuid",
      "email": "user@example.com"
    },
    "updatedAt": "2025-01-15T00:00:00.000Z",
    "updatedBy": {
      "id": "uuid",
      "email": "user@example.com"
    }
  }
}
```

---

## Testing the API

### Using cURL

```bash
# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Get categories (with token)
curl -X GET http://localhost:8000/api/categories \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Create category
curl -X POST http://localhost:8000/api/categories \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Electronics","slug":"electronics"}'
```

### Using Swagger UI

Navigate to `http://localhost:8000/api-docs` in your browser for interactive API documentation.

---

## Conclusion

The Inventra Backend API follows RESTful conventions with proper JWT authentication and role-based authorization. The API structure is well-organized with clear separation of concerns between routes, controllers, and services.

### Key Takeaways

1. ✅ **JWT Authentication** - Properly implemented with access/refresh token pattern
2. ✅ **Role-Based Authorization** - Correctly applied to protected endpoints
3. ✅ **Standard Response Format** - Consistent across all endpoints with pagination meta
4. ✅ **Pagination Support** - All list endpoints support `page` and `limit` parameters
5. ✅ **Supabase Integration** - Connected to Supabase PostgreSQL with compatible schema
6. ⚠️ **Security Enhancements** - Consider implementing rate limiting, token rotation (see recommendations)
7. ⚠️ **Missing Features** - Some endpoints still need implementation (user management, stock transfer)

### Recent Updates

#### v1.2.0 (2026-02-19) - Security Fix Release
- ✅ **CRITICAL:** Implemented password verification in login endpoint
- ✅ Added `passwordHash` column to Profile entity
- ✅ Created admin seed script for default user
- ✅ Fixed refresh token collision issue (added `jti` claim)
- ✅ Implemented refresh token rotation
- ✅ All authentication tests now passing (32/32)

#### v1.1.0 (2026-02-18)
- ✅ Added pagination with meta response to all list endpoints
- ✅ Updated login response to use `profile` wrapper with `tokens` nested object
- ✅ Fixed Supabase schema compatibility for ActivityLog and RefreshToken entities
- ✅ Standardized query parameters across all endpoints (page, limit, search, filters)

### Database Connection

- **Type:** PostgreSQL (Supabase)
- **Connection:** Direct connection with SSL
- **ORM:** TypeORM with `SnakeCaseNamingStrategy`
- **Schema Sync:** Manual (`synchronize: false`) for RLS policy compatibility

---

## Schema Notes

### Database Compatibility

The backend uses TypeORM with PostgreSQL (Supabase). The following schema changes were made for Supabase compatibility:

**ActivityLog Entity:**
| Backend Column | Database Column | Type |
|----------------|-----------------|------|
| entity | entity | VARCHAR |
| recordId | record_id | UUID |
| oldValues | old_values | JSONB |
| newValues | new_values | JSONB |
| ipAddress | ip_address | VARCHAR |
| userAgent | user_agent | TEXT |

**RefreshToken Entity:**
| Backend Column | Database Column | Type |
|----------------|-----------------|------|
| userId | user_id | UUID |
| isRevoked | is_revoked | BOOLEAN |

**Note:** TypeORM `synchronize: false` is set for Supabase compatibility. Schema changes are managed manually.

---

**Document Version:** 1.2.0
**Last Updated:** 2026-02-19
**Generated by:** System Analyst
