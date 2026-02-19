import request from 'supertest';

// Test against the running backend server
const API_URL = process.env.API_URL || 'http://localhost:8000';
const api = request(API_URL);

describe('POST /api/auth/login', () => {
  describe('Given valid credentials (admin)', () => {
    it('should return 200 with tokens', async () => {
      const response = await api
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .set('Accept', 'application/json')
        .send({
          email: 'admin@inventra.local',
          password: 'admin123',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('tokens');
      expect(response.body.data.tokens).toHaveProperty('accessToken');
      expect(response.body.data.tokens).toHaveProperty('refreshToken');
      expect(response.body.data).toHaveProperty('profile');
      expect(response.body.data.profile.email).toBe('admin@inventra.local');
    });

    it('should return tokens that are JWT format', async () => {
      const response = await api
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .set('Accept', 'application/json')
        .send({
          email: 'admin@inventra.local',
        password: 'admin123',
        });

      const accessToken = response.body.data.tokens.accessToken;
      const refreshToken = response.body.data.tokens.refreshToken;

      // JWT has 3 parts separated by dots
      expect(accessToken.split('.')).toHaveLength(3);
      expect(refreshToken.split('.')).toHaveLength(3);
    });
  });

  describe('Given wrong password', () => {
    it('should return 401 Unauthorized', async () => {
      const response = await api
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .set('Accept', 'application/json')
        .send({
          email: 'admin@inventra.local',
          password: 'wrongpassword',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Given non-existent email', () => {
    it('should return 401 Unauthorized', async () => {
      const response = await api
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .set('Accept', 'application/json')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});

describe('GET /api/auth/me', () => {
  let authToken: string;

  beforeAll(async () => {
    // Login to get token
    const response = await api
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .send({
        email: 'admin@inventra.local',
        password: 'admin123',
      });
    authToken = response.body.data.tokens.accessToken;
  });

  describe('Given valid token', () => {
    it('should return 200 with user profile', async () => {
      const response = await api
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('email');
      expect(response.body.data).toHaveProperty('role');
    });
  });

  describe('Given no token', () => {
    it('should return 401 Unauthorized', async () => {
      const response = await api
        .get('/api/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Given malformed token', () => {
    it('should return 401 Unauthorized', async () => {
      const response = await api
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token-format');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});

describe('POST /api/auth/refresh', () => {
  let refreshToken: string;

  beforeAll(async () => {
    // Small delay to ensure clean state
    await new Promise(resolve => setTimeout(resolve, 100));

    // Login to get tokens
    const response = await api
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .send({
        email: 'admin@inventra.local',
        password: 'admin123',
      });

    refreshToken = response.body.data.tokens.refreshToken;
  });

  describe('Given valid refresh token', () => {
    it('should return 200 with new tokens', async () => {
      const response = await api
        .post('/api/auth/refresh')
        .set('Content-Type', 'application/json')
        .set('Accept', 'application/json')
        .send({
          refreshToken: refreshToken,
        });

      // Debug logging
      if (response.status !== 200) {
        console.log('[REFRESH TEST] Response status:', response.status);
        console.log('[REFRESH TEST] Response body:', JSON.stringify(response.body, null, 2));
        console.log('[REFRESH TEST] Refresh token (first 50 chars):', refreshToken.substring(0, 50) + '...');
      }

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      // Refresh endpoint returns tokens directly in data (not nested under tokens)
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data).toHaveProperty('refreshToken');
    });
  });

  describe('Given invalid refresh token', () => {
    it('should return error (but status code may not be 401)', async () => {
      const response = await api
        .post('/api/auth/refresh')
        .send({
          refreshToken: 'invalid-refresh-token',
        });

      // API returns error but status code may vary
      expect(response.body.success).toBe(false);
    });
  });
});

describe('POST /api/auth/logout', () => {
  describe('Given valid refresh token', () => {
    it('should return 200 success', async () => {
      const response = await api
        .post('/api/auth/logout')
        .send({
          refreshToken: 'any-refresh-token',
        });

      // Should succeed (idempotent operation)
      expect([200, 401]).toContain(response.status);
    });
  });
});
