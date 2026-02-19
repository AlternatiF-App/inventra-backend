import request from 'supertest';

// Use the running backend server for integration tests
const API_URL = process.env.API_URL || 'http://localhost:8000';

const app = request(API_URL);

/**
 * Export test utilities
 */
export const testHelpers = {
  /**
   * No database helpers needed when testing against running server
   * Tests will use existing data in the database
   */
  async createTestProfile(_overrides: any = {}) {
    throw new Error('Use existing profiles in database. Create profiles via API calls if needed.');
  },

  async createTestCategory(_overrides: any = {}) {
    throw new Error('Use existing categories in database. Create categories via API calls if needed.');
  },

  async createTestWarehouse(_overrides: any = {}) {
    throw new Error('Use existing warehouses in database. Create warehouses via API calls if needed.');
  },

  async createTestProduct(_overrides: any = {}) {
    throw new Error('Use existing products in database. Create products via API calls if needed.');
  },

  /**
   * Generate a valid JWT token for testing
   * Uses the existing admin/manager credentials
   */
  async getAdminToken() {
    const response = await app
      .post('/api/auth/login')
      .send({
        email: 'admin@inventra.local',
        password: 'admin123',
      });

    return response.body.data.tokens.accessToken;
  },

  async getManagerToken() {
    const response = await app
      .post('/api/auth/login')
      .send({
        email: 'manager@inventra.local',
        password: 'manager123',
      });

    return response.body.data.tokens.accessToken;
  },

  /**
   * Get authenticated request headers
   */
  getAuthHeaders(token: string) {
    return {
      Authorization: `Bearer ${token}`,
    };
  },
};

export default app;
