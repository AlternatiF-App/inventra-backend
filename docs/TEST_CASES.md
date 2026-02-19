# Inventra API Test Cases

**Project:** Inventra Point of Sale System
**Document Version:** 1.1.0
**Last Updated:** 2026-02-18

---

## Test Case Legend

| Code | Meaning |
|------|---------|
| TC | Test Case |
| AUTH | Authentication Module |
| CAT | Categories Module |
| PRD | Products Module |
| WH | Warehouses Module |
| TXN | Transactions Module |
| ACT | Activity Logs Module |
| DASH | Dashboard Module |
| SEC | Security Tests |
| PERF | Performance Tests |

---

## Schema Notes (Updated: 2026-02-18)

### Entity Changes for Supabase Compatibility

**ActivityLog Entity:**
| Old Column | New Column | Type |
|------------|------------|------|
| entity_type | entity | VARCHAR |
| entity_id | record_id | UUID (nullable) |
| changes | old_values | JSONB (nullable) |
| (none) | new_values | JSONB (nullable) |

**RefreshToken Entity:**
| Old Column | New Column | Type |
|------------|------------|------|
| profile_id | user_id | UUID |
| revoked_at | (removed) | - |
| user_agent | (removed) | - |
| ip_address | (removed) | - |

### Standard Response Format

All GET endpoints that return lists now follow this format:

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

---

## Module 1: Authentication (15 Test Cases)

### TC-AUTH-001: User Registration - Success

| Field | Value |
|-------|-------|
| **Title** | Register new user with valid data |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `POST /api/auth/register` |

**Test Steps:**
1. Send POST request to `/api/auth/register`
2. Include valid email, password (6+ chars), and displayName

**Request Body:**
```json
{
  "email": "testuser@example.com",
  "password": "password123",
  "displayName": "Test User"
}
```

**Expected Result:**
- HTTP Status: 201 Created
- Response contains success: true
- Response contains user data with id, email, displayName
- Password is NOT returned in response

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-AUTH-002: User Registration - Duplicate Email

| Field | Value |
|-------|-------|
| **Title** | Register with existing email |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `POST /api/auth/register` |

**Test Steps:**
1. Register a user with email test@example.com
2. Attempt to register another user with same email

**Expected Result:**
- HTTP Status: 409 Conflict
- Response contains error message about existing email

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-AUTH-003: User Registration - Weak Password

| Field | Value |
|-------|-------|
| **Title** | Register with password < 6 characters |
| **Priority** | Medium |
| **Type** | Validation |
| **Endpoint** | `POST /api/auth/register` |

**Request Body:**
```json
{
  "email": "test@example.com",
  "password": "12345"
}
```

**Expected Result:**
- HTTP Status: 400 Bad Request
- Response contains validation error about password length

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-AUTH-004: User Login - Success

| Field | Value |
|-------|-------|
| **Title** | Login with valid credentials |
| **Priority** | Critical |
| **Type** | Functional |
| **Endpoint** | `POST /api/auth/login` |

**Test Steps:**
1. Register a user
2. Login with same credentials

**Request Body:**
```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

**Expected Result:**
- HTTP Status: 200 OK
- Response contains:
  - accessToken (JWT, expires in 15min)
  - refreshToken (JWT, expires in 7 days)
  - user object with id, email, displayName, role

**Actual Result:** Login successful with tokens returned. Profile includes authUserId, phoneNumber, avatarUrl, isActive fields.

**Status:** ✅ Pass

---

### TC-AUTH-005: User Login - Wrong Password

| Field | Value |
|-------|-------|
| **Title** | Login with incorrect password |
| **Priority** | Critical |
| **Type** | Functional |
| **Endpoint** | `POST /api/auth/login` |

**Expected Result:**
- HTTP Status: 401 Unauthorized
- Response contains error message about invalid credentials

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-AUTH-006: User Login - Non-existent Email

| Field | Value |
|-------|-------|
| **Title** | Login with unregistered email |
| **Priority** | Critical |
| **Type** | Functional |
| **Endpoint** | `POST /api/auth/login` |

**Expected Result:**
- HTTP Status: 401 Unauthorized
- Generic error message (don't reveal if email exists)

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-AUTH-007: Refresh Token - Valid

| Field | Value |
|-------|-------|
| **Title** | Refresh access token with valid refresh token |
| **Priority** | Critical |
| **Type** | Functional |
| **Endpoint** | `POST /api/auth/refresh` |

**Request Body:**
```json
{
  "refreshToken": "valid-refresh-token-from-login"
}
```

**Expected Result:**
- HTTP Status: 200 OK
- Response contains new accessToken
- Response contains new refreshToken (if rotation implemented)

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-AUTH-008: Refresh Token - Expired

| Field | Value |
|-------|-------|
| **Title** | Refresh with expired token |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `POST /api/auth/refresh` |

**Expected Result:**
- HTTP Status: 401 Unauthorized
- Response contains error about expired token

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-AUTH-009: Logout - Success

| Field | Value |
|-------|-------|
| **Title** | Logout with valid refresh token |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `POST /api/auth/logout` |

**Test Steps:**
1. Login and get refresh token
2. Logout with that token
3. Attempt to use the same refresh token again

**Expected Result:**
- Step 2: HTTP Status 200 OK
- Step 3: HTTP Status 401 Unauthorized (token blacklisted)

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-AUTH-010: Get Current User - Valid Token

| Field | Value |
|-------|-------|
| **Title** | Get /me endpoint with valid token |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `GET /api/auth/me` |

**Request Headers:**
```
Authorization: Bearer valid-access-token
```

**Expected Result:**
- HTTP Status: 200 OK
- Response contains user profile data including email, displayName, role

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-AUTH-011: Get Current User - No Token

| Field | Value |
|-------|-------|
| **Title** | Get /me without authorization header |
| **Priority** | High |
| **Type** | Security |
| **Endpoint** | `GET /api/auth/me` |

**Expected Result:**
- HTTP Status: 401 Unauthorized
- Response contains error about missing authorization

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-AUTH-012: Get Current User - Malformed Token

| Field | Value |
|-------|-------|
| **Title** | Get /me with malformed token |
| **Priority** | High |
| **Type** | Security |
| **Endpoint** | `GET /api/auth/me` |

**Request Headers:**
```
Authorization: Bearer invalid.token.format
```

**Expected Result:**
- HTTP Status: 401 Unauthorized

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-AUTH-013: Get Current User - Expired Token

| Field | Value |
|-------|-------|
| **Title** | Get /me with expired access token |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `GET /api/auth/me` |

**Expected Result:**
- HTTP Status: 401 Unauthorized
- Response contains error about expired token

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-AUTH-014: Token Expiration - Access Token (15 min)

| Field | Value |
|-------|-------|
| **Title** | Access token expires after 15 minutes |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `GET /api/auth/me` |

**Test Steps:**
1. Login and capture access token
2. Wait 16 minutes (or set JWT_EXPIRES_IN to 1s for testing)
3. Attempt to use the access token

**Expected Result:**
- HTTP Status: 401 Unauthorized
- Error message about expired token

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-AUTH-015: Token Expiration - Refresh Token (7 days)

| Field | Value |
|-------|-------|
| **Title** | Refresh token expires after 7 days |
| **Priority** | Medium |
| **Type** | Functional |
| **Endpoint** | `POST /api/auth/refresh` |

**Test Steps:**
1. Use a refresh token older than 7 days
2. Attempt to refresh

**Expected Result:**
- HTTP Status: 401 Unauthorized
- Error message about expired token

**Actual Result:** _____________

**Status:** Pass / Fail

---

## Module 2: Categories (12 Test Cases)

### TC-CAT-001: Get All Categories - Success

| Field | Value |
|-------|-------|
| **Title** | Retrieve all categories |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `GET /api/categories` |

**Request Headers:**
```
Authorization: Bearer valid-token
```

**Expected Result:**
- HTTP Status: 200 OK
- Response contains:
  - success: true
  - data: array of categories
  - meta: { page, limit, total, totalPages }
- Each category has: id, name, slug, description, imageUrl, parent

**Actual Result:** Returns 2 categories (Elektronik, Pakaian) from Supabase with meta pagination info.

**Status:** ✅ Pass

---

### TC-CAT-002: Get Category Tree - Success

| Field | Value |
|-------|-------|
| **Title** | Retrieve hierarchical category tree |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `GET /api/categories/tree` |

**Expected Result:**
- HTTP Status: 200 OK
- Response contains tree structure with nested children
- Root categories have children array
- Nested categories properly structured

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-CAT-003: Get Category by ID - Success

| Field | Value |
|-------|-------|
| **Title** | Retrieve single category |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `GET /api/categories/{id}` |

**Expected Result:**
- HTTP Status: 200 OK
- Response contains category with all fields
- Includes parent info if parentId exists
- Includes productCount

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-CAT-004: Get Category by ID - Not Found

| Field | Value |
|-------|-------|
| **Title** | Retrieve non-existent category |
| **Priority** | Medium |
| **Type** | Functional |
| **Endpoint** | `GET /api/categories/{invalid-id}` |

**Expected Result:**
- HTTP Status: 404 Not Found

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-CAT-005: Create Category - Admin Success

| Field | Value |
|-------|-------|
| **Title** | Create category as admin |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `POST /api/categories` |

**Request Body:**
```json
{
  "name": "Electronics",
  "slug": "electronics",
  "description": "Electronic devices"
}
```

**Expected Result:**
- HTTP Status: 201 Created
- Response contains created category with generated id

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-CAT-006: Create Category - Staff Forbidden

| Field | Value |
|-------|-------|
| **Title** | Create category as warehouse staff |
| **Priority** | High |
| **Type** | Authorization |
| **Endpoint** | `POST /api/categories` |

**Test Steps:**
1. Login as WAREHOUSE_STAFF
2. Attempt to create category

**Expected Result:**
- HTTP Status: 403 Forbidden

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-CAT-007: Create Category - Duplicate Slug

| Field | Value |
|-------|-------|
| **Title** | Create category with existing slug |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `POST /api/categories` |

**Test Steps:**
1. Create category with slug "electronics"
2. Attempt to create another with same slug

**Expected Result:**
- HTTP Status: 409 Conflict

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-CAT-008: Update Category - Success

| Field | Value |
|-------|-------|
| **Title** | Update existing category |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `PUT /api/categories/{id}` |

**Request Body:**
```json
{
  "name": "Electronics Updated",
  "description": "Updated description"
}
```

**Expected Result:**
- HTTP Status: 200 OK
- Category is updated in database
- updatedAt timestamp is updated

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-CAT-009: Delete Category - No Children

| Field | Value |
|-------|-------|
| **Title** | Delete category without children |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `DELETE /api/categories/{id}` |

**Expected Result:**
- HTTP Status: 200 OK
- Category is removed from database

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-CAT-010: Delete Category - With Children

| Field | Value |
|-------|-------|
| **Title** | Delete category that has child categories |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `DELETE /api/categories/{id}` |

**Expected Result:**
- HTTP Status: 409 Conflict
- Error message about existing child categories

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-CAT-011: Delete Category - With Products

| Field | Value |
|-------|-------|
| **Title** | Delete category that has products |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `DELETE /api/categories/{id}` |

**Expected Result:**
- HTTP Status: 409 Conflict
- Error message about existing products

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-CAT-012: Search Categories

| Field | Value |
|-------|-------|
| **Title** | Search categories by name |
| **Priority** | Medium |
| **Type** | Functional |
| **Endpoint** | `GET /api/categories?search=electro` |

**Expected Result:**
- HTTP Status: 200 OK
- Response contains filtered results matching "electro"

**Actual Result:** _____________

**Status:** Pass / Fail

---

## Module 3: Products (15 Test Cases)

### TC-PRD-001: Get All Products - Success

| Field | Value |
|-------|-------|
| **Title** | Retrieve paginated products |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `GET /api/products?page=1&limit=10` |

**Expected Result:**
- HTTP Status: 200 OK
- Response contains array of products
- Meta contains: page, limit, total, totalPages

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-002: Get Products - With Filters

| Field | Value |
|-------|-------|
| **Title** | Filter products by category |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `GET /api/products?categoryId={uuid}` |

**Expected Result:**
- HTTP Status: 200 OK
- Only products from specified category returned

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-003: Get Products - Pagination

| Field | Value |
|-------|-------|
| **Title** | Verify pagination works correctly |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `GET /api/products?page=2&limit=5` |

**Expected Result:**
- HTTP Status: 200 OK
- Returns second page of 5 items
- Meta.page = 2, Meta.limit = 5

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-004: Get Product by ID - Success

| Field | Value |
|-------|-------|
| **Title** | Retrieve single product |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `GET /api/products/{id}` |

**Expected Result:**
- HTTP Status: 200 OK
- Response contains full product details
- Includes category info
- Includes stockByWarehouse array

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-005: Get Low Stock Products

| Field | Value |
|-------|-------|
| **Title** | Retrieve products below threshold |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `GET /api/products/low-stock` |

**Expected Result:**
- HTTP Status: 200 OK
- Only products with currentStock < lowStockThreshold

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-006: Create Product - Admin Success

| Field | Value |
|-------|-------|
| **Title** | Create product as admin |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `POST /api/products` |

**Request Body:**
```json
{
  "name": "MacBook Pro",
  "sku": "APPLE-MBP-14",
  "barcode": "1234567890123",
  "price": 1999.99,
  "cost": 1499.99,
  "categoryId": "uuid",
  "lowStockThreshold": 10
}
```

**Expected Result:**
- HTTP Status: 201 Created
- Product created with all fields

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-007: Create Product - Staff Forbidden

| Field | Value |
|-------|-------|
| **Title** | Create product as warehouse staff |
| **Priority** | High |
| **Type** | Authorization |
| **Endpoint** | `POST /api/products` |

**Expected Result:**
- HTTP Status: 403 Forbidden

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-008: Create Product - Duplicate SKU

| Field | Value |
|-------|-------|
| **Title** | Create product with existing SKU |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `POST /api/products` |

**Expected Result:**
- HTTP Status: 409 Conflict

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-009: Update Product - Success

| Field | Value |
|-------|-------|
| **Title** | Update existing product |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `PUT /api/products/{id}` |

**Expected Result:**
- HTTP Status: 200 OK
- Product fields updated
- updatedAt timestamp changed

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-010: Delete Product - Success

| Field | Value |
|-------|-------|
| **Title** | Delete existing product |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `DELETE /api/products/{id}` |

**Expected Result:**
- HTTP Status: 200 OK
- Product removed from database

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-011: Search Products by Name

| Field | Value |
|-------|-------|
| **Title** | Search products by name/sku/barcode |
| **Priority** | Medium |
| **Type** | Functional |
| **Endpoint** | `GET /api/products?search=macbook` |

**Expected Result:**
- HTTP Status: 200 OK
- Results matching search term

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-012: Filter by Warehouse

| Field | Value |
|-------|-------|
| **Title** | Get products in specific warehouse |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `GET /api/products?warehouseId={uuid}` |

**Expected Result:**
- HTTP Status: 200 OK
- Products with stock in that warehouse

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-013: Price Range Filter

| Field | Value |
|-------|-------|
| **Title** | Filter products by price range |
| **Priority** | Medium |
| **Type** | Functional |
| **Endpoint** | `GET /api/products?minPrice=100&maxPrice=500` |

**Expected Result:**
- HTTP Status: 200 OK
- Products with price between 100-500

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-014: Sort Products

| Field | Value |
|-------|-------|
| **Title** | Sort products by price ascending |
| **Priority** | Medium |
| **Type** | Functional |
| **Endpoint** | `GET /api/products?sortBy=price&sortOrder=asc` |

**Expected Result:**
- HTTP Status: 200 OK
- Products sorted by price (lowest first)

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-PRD-015: Get Product - Not Found

| Field | Value |
|-------|-------|
| **Title** | Get non-existent product |
| **Priority** | Medium |
| **Type** | Functional |
| **Endpoint** | `GET /api/products/{invalid-id}` |

**Expected Result:**
- HTTP Status: 404 Not Found

**Actual Result:** _____________

**Status:** Pass / Fail

---

## Module 4: Security Tests (8 Test Cases)

### TC-SEC-001: SQL Injection Attempt

| Field | Value |
|-------|-------|
| **Title** | SQL injection in search parameter |
| **Priority** | Critical |
| **Type** | Security |
| **Endpoint** | `GET /api/products?search=' OR '1'='1` |

**Expected Result:**
- HTTP Status: 400 Bad Request OR results sanitized
- No database error exposed

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-SEC-002: XSS Attempt

| Field | Value |
|-------|-------|
| **Title** | XSS in product name |
| **Priority** | Critical |
| **Type** | Security |
| **Endpoint** | `POST /api/products` |

**Request Body:**
```json
{
  "name": "<script>alert('xss')</script>",
  "sku": "TEST-001",
  "price": 100
}
```

**Expected Result:**
- Input sanitized or rejected
- Script not executed when retrieved

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-SEC-003: Authorization Bypass - No Token

| Field | Value |
|-------|-------|
| **Title** | Access protected endpoint without token |
| **Priority** | Critical |
| **Type** | Security |
| **Endpoint** | `GET /api/categories` |

**Expected Result:**
- HTTP Status: 401 Unauthorized

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-SEC-004: Role Bypass - Staff as Admin

| Field | Value |
|-------|-------|
| **Title** | Staff user accessing admin endpoint |
| **Priority** | Critical |
| **Type** | Security |
| **Endpoint** | `DELETE /api/warehouses/{id}` |

**Expected Result:**
- HTTP Status: 403 Forbidden

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-SEC-005: Path Traversal Attempt

| Field | Value |
|-------|-------|
| **Title** | Path traversal in ID parameter |
| **Priority** | High |
| **Type** | Security |
| **Endpoint** | `GET /api/categories/../../users` |

**Expected Result:**
- HTTP Status: 400 Bad Request OR 404 Not Found

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-SEC-006: Oversized Input

| Field | Value |
|-------|-------|
| **Title** | Send extremely large input |
| **Priority** | Medium |
| **Type** | Security |
| **Endpoint** | `POST /api/categories` |

**Request Body:**
```json
{
  "name": "A very long string... (10,000+ characters)"
}
```

**Expected Result:**
- HTTP Status: 400 Bad Request OR properly handled

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-SEC-007: Special Characters Handling

| Field | Value |
|-------|-------|
| **Title** | Special characters in input fields |
| **Priority** | Medium |
| **Type** | Security |
| **Endpoint** | `POST /api/categories` |

**Request Body:**
```json
{
  "name": "Test@#$%^&*()",
  "slug": "test-123-!@#"
}
```

**Expected Result:**
- HTTP Status: 201 Created OR 400 with validation error
- If created, special chars properly escaped

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-SEC-008: Invalid JSON

| Field | Value |
|-------|-------|
| **Title** | Send malformed JSON |
| **Priority** | Medium |
| **Type** | Security |
| **Endpoint** | `POST /api/categories` |

**Request Body:**
```
{ "name": "test", invalid json }
```

**Expected Result:**
- HTTP Status: 400 Bad Request

**Actual Result:** _____________

**Status:** Pass / Fail

---

## Module 5: Transactions (10 Test Cases)

### TC-TXN-001: Stock In - Success

| Field | Value |
|-------|-------|
| **Title** | Create stock-in transaction |
| **Priority** | Critical |
| **Type** | Functional |
| **Endpoint** | `POST /api/transactions/stock-in` |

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

**Expected Result:**
- HTTP Status: 201 Created
- Product stock increased by 10
- Transaction record created
- Activity log created

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-TXN-002: Stock Out - Success

| Field | Value |
|-------|-------|
| **Title** | Create stock-out transaction |
| **Priority** | Critical |
| **Type** | Functional |
| **Endpoint** | `POST /api/transactions/stock-out` |

**Expected Result:**
- HTTP Status: 201 Created
- Product stock decreased by quantity
- Transaction record created

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-TXN-003: Stock Out - Insufficient Stock

| Field | Value |
|-------|-------|
| **Title** | Stock out more than available |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `POST /api/transactions/stock-out` |

**Request Body:**
```json
{
  "warehouseId": "uuid",
  "items": [
    {
      "productId": "uuid",
      "quantity": 99999
    }
  ]
}
```

**Expected Result:**
- HTTP Status: 400 Bad Request
- Error message about insufficient stock

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-TXN-004: Delete Draft Transaction

| Field | Value |
|-------|-------|
| **Title** | Delete transaction with DRAFT status |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `DELETE /api/transactions/{id}` |

**Expected Result:**
- HTTP Status: 200 OK
- Transaction deleted
- Stock changes rolled back

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-TXN-005: Delete Completed Transaction - Forbidden

| Field | Value |
|-------|-------|
| **Title** | Attempt to delete COMPLETED transaction |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `DELETE /api/transactions/{id}` |

**Expected Result:**
- HTTP Status: 409 Conflict
- Error message about cannot delete completed transaction

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-TXN-006: Get Transactions - Filter by Type

| Field | Value |
|-------|-------|
| **Title** | Filter transactions by STOCK_IN type |
| **Priority** | Medium |
| **Type** | Functional |
| **Endpoint** | `GET /api/transactions?type=STOCK_IN` |

**Expected Result:**
- HTTP Status: 200 OK
- Only STOCK_IN transactions returned

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-TXN-007: Get Transactions - Date Range

| Field | Value |
|-------|-------|
| **Title** | Filter transactions by date range |
| **Priority** | Medium |
| **Type** | Functional |
| **Endpoint** | `GET /api/transactions?startDate=2025-01-01&endDate=2025-01-31` |

**Expected Result:**
- HTTP Status: 200 OK
- Only transactions within date range

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-TXN-008: Transaction - Activity Log Created

| Field | Value |
|-------|-------|
| **Title** | Verify activity log on transaction |
| **Priority** | High |
| **Type** | Integration |
| **Endpoint** | `POST /api/transactions/stock-in` + `GET /api/activity-logs` |

**Test Steps:**
1. Create stock-in transaction
2. Query activity logs

**Expected Result:**
- Activity log entry exists
- Action = CREATE
- EntityType = Transaction
- EntityId matches transaction id

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-TXN-009: Get Recent Transactions

| Field | Value |
|-------|-------|
| **Title** | Retrieve recent transactions |
| **Priority** | Medium |
| **Type** | Functional |
| **Endpoint** | `GET /api/transactions/recent?limit=5` |

**Expected Result:**
- HTTP Status: 200 OK
- Returns 5 most recent transactions
- Ordered by createdAt DESC

**Actual Result:** _____________

**Status:** Pass / Fail

---

### TC-TXN-010: Transaction - Multiple Items

| Field | Value |
|-------|-------|
| **Title** | Create transaction with multiple products |
| **Priority** | High |
| **Type** | Functional |
| **Endpoint** | `POST /api/transactions/stock-in` |

**Request Body:**
```json
{
  "warehouseId": "uuid",
  "items": [
    { "productId": "uuid-1", "quantity": 10, "unitCost": 100 },
    { "productId": "uuid-2", "quantity": 20, "unitCost": 200 },
    { "productId": "uuid-3", "quantity": 15, "unitCost": 150 }
  ]
}
```

**Expected Result:**
- HTTP Status: 201 Created
- All products stock updated
- Transaction has 3 line items

**Actual Result:** _____________

**Status:** Pass / Fail

---

## Test Execution Summary

### Test Coverage by Module

| Module | Total Cases | Executed | Passed | Failed | Pass Rate |
|--------|-------------|----------|--------|--------|-----------|
| Authentication | 15 | 0 | 0 | 0 | - |
| Categories | 12 | 0 | 0 | 0 | - |
| Products | 15 | 0 | 0 | 0 | - |
| Security | 8 | 0 | 0 | 0 | - |
| Transactions | 10 | 0 | 0 | 0 | - |
| **TOTAL** | **60** | **0** | **0** | **0** | **-** |

### Defect Summary

| Severity | Count | List |
|----------|-------|------|
| S1 - Critical | 0 | |
| S2 - High | 0 | |
| S3 - Medium | 0 | |
| S4 - Low | 0 | |

---

**Test Execution Date:** _____________
**Tester Name:** _____________
**Test Environment:** _____________
