# Inventra Backend Testing Guide

This guide covers the testing setup, running tests, and writing new tests for the Inventra Backend API.

---

## Table of Contents

1. [Setup](#setup)
2. [Running Tests](#running-tests)
3. [Test Structure](#test-structure)
4. [Writing Tests](#writing-tests)
5. [Test Data Management](#test-data-management)
6. [CI/CD Integration](#cicd-integration)

---

## Setup

### Prerequisites

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up test database:**
   ```bash
   # Using Docker
   docker run -d \
     --name inventra-test-db \
     -e POSTGRES_USER=postgres \
     -e POSTGRES_PASSWORD=postgres \
     -e POSTGRES_DB=inventra_test \
     -p 5433:5432 \
     postgres:16
   ```

3. **Configure test environment:**
   Copy `.env.test` and adjust if needed:
   ```bash
   cp .env.test .env.test.local
   ```

---

## Running Tests

### Run All Tests

```bash
npm test
```

### Run Specific Test Suites

```bash
# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration
```

### Watch Mode

```bash
npm run test:watch
```

### Coverage Report

```bash
npm run test:coverage
```

Coverage report will be generated in `coverage/` directory.

### Run Specific Test File

```bash
npx jest tests/integration/auth.api.test.ts
```

---

## Test Structure

```
tests/
├── setup.ts                    # Test setup and utilities
├── unit/                       # Unit tests
│   └── jwt.util.test.ts       # Utility function tests
└── integration/                # Integration tests
    ├── auth.api.test.ts       # Authentication endpoint tests
    ├── categories.api.test.ts # Category endpoint tests
    ├── products.api.test.ts   # Product endpoint tests
    └── ...
```

### Test Files Naming Convention

- Unit tests: `*.util.test.ts`, `*.service.test.ts`
- Integration tests: `*.api.test.ts`
- E2E tests: `*.e2e.test.ts`

---

## Writing Tests

### Unit Test Example

```typescript
import { generateAccessToken, verifyToken } from '../../src/utils/jwt.util';

describe('JWT Utilities', () => {
  describe('generateAccessToken', () => {
    it('should generate a valid JWT token', () => {
      const payload = {
        id: '123',
        email: 'test@example.com',
        role: 'ADMIN',
      };

      const token = generateAccessToken(payload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3);
    });
  });
});
```

### Integration Test Example

```typescript
import request from 'supertest';
import app, { testHelpers } from '../setup';

describe('POST /api/categories', () => {
  let adminToken: string;

  beforeEach(async () => {
    const admin = await testHelpers.createTestUser({ role: 'ADMIN' });
    adminToken = testHelpers.generateTestToken(admin);
  });

  it('should create category when authenticated as admin', async () => {
    const response = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Electronics',
        slug: 'electronics',
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.name).toBe('Electronics');
  });
});
```

### Test Structure (AAA Pattern)

Follow the Arrange-Act-Assert pattern:

```typescript
it('should do something when condition is met', async () => {
  // Arrange - Set up test data
  const user = await testHelpers.createTestUser();
  const token = testHelpers.generateTestToken(user);

  // Act - Execute the code being tested
  const response = await request(app)
    .get('/api/categories')
    .set('Authorization', `Bearer ${token}`);

  // Assert - Verify the result
  expect(response.status).toBe(200);
  expect(response.body.data).toBeInstanceOf(Array);
});
```

---

## Test Data Management

### Test Helpers

Use the provided `testHelpers` for creating test data:

```typescript
import { testHelpers } from '../setup';

// Create test user
const user = await testHelpers.createTestUser({
  email: 'test@example.com',
  role: 'ADMIN',
});

// Create test category
const category = await testHelpers.createTestCategory({
  name: 'Electronics',
  slug: 'electronics',
});

// Create test warehouse
const warehouse = await testHelpers.createTestWarehouse({
  name: 'Main Warehouse',
  code: 'WH-001',
});

// Create test product
const product = await testHelpers.createProduct({
  name: 'Laptop',
  sku: 'LP-001',
  price: 999.99,
});

// Generate auth token
const token = testHelpers.generateTestToken(user);

// Get auth headers
const headers = testHelpers.getAuthHeaders(user);
```

### Database Cleanup

The test setup automatically cleans up tables between tests:

```typescript
// In setup.ts - runs after each test
afterEach(async () => {
  // Truncates all tables in correct order
  await dataSource.query(`TRUNCATE TABLE "user", "category", "product" CASCADE`);
});
```

---

## Writing New Test Suites

### Step 1: Create Test File

```bash
touch tests/integration/products.api.test.ts
```

### Step 2: Import Dependencies

```typescript
import request from 'supertest';
import app, { testHelpers } from '../setup';
```

### Step 3: Write Test Suite

```typescript
describe('GET /api/products', () => {
  let authToken: string;

  beforeEach(async () => {
    const user = await testHelpers.createTestUser();
    authToken = testHelpers.generateTestToken(user);
  });

  describe('Given authenticated user', () => {
    it('should return products list', async () => {
      const response = await request(app)
        .get('/api/products')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
    });
  });
});
```

### Step 4: Run Tests

```bash
npm test -- products.api.test.ts
```

---

## Coverage Targets

| Module | Target | Current |
|--------|--------|---------|
| JWT Utilities | 90% | - |
| Password Utilities | 90% | - |
| API Response Utils | 80% | - |
| Controllers | 80% | - |
| Services | 80% | - |
| **Overall** | **80%** | **-** |

---

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: inventra_test
        ports:
          - 5433:5432

    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm install

      - name: Run tests
        run: npm test

      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

---

## Troubleshooting

### Tests Fail with Database Connection Error

**Solution:** Ensure test database is running:
```bash
docker ps | grep inventra-test-db
```

### Tests Timeout

**Solution:** Increase test timeout in `jest.config.js`:
```javascript
testTimeout: 30000, // 30 seconds
```

### Foreign Key Constraint Errors

**Solution:** Ensure `afterEach` cleanup runs in correct order. The order in `setup.ts` handles this.

### Port Already in Use

**Solution:** Change test port in `.env.test`:
```
PORT=8001
```

---

## Best Practices

1. **Test one thing per test** - Keep tests focused
2. **Use descriptive test names** - Explain what is being tested
3. **Follow AAA pattern** - Arrange, Act, Assert
4. **Clean up test data** - Use `testHelpers` and `afterEach`
5. **Test edge cases** - Empty inputs, null values, boundary conditions
6. **Mock external services** - Don't call real external APIs
7. **Keep tests fast** - Unit tests should run in milliseconds
8. **Use appropriate assertions** - `toBe`, `toEqual`, `toStrictEqual`, etc.

---

## Resources

- [Jest Documentation](https://jestjs.io/)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
