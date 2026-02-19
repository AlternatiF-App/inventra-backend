# Implementation Plan: Frontend & Backend Integration

**Created:** 2026-02-18
**Last Updated:** 2026-02-19
**Status:** Active

---

## Overview

This plan covers:
1. Backend security fixes (COMPLETED - v1.2.0)
2. Frontend implementation guidance for authentication
3. API integration patterns for frontend

---

## Part 1: Backend Security Fixes ✅ COMPLETED

### 1.1 Password Verification Implementation

**Status:** ✅ Completed (2026-02-19)

**Changes Made:**
| File | Change |
|------|--------|
| `src/entities/Profile.entity.ts` | Added `passwordHash` column |
| `src/services/auth.service.ts` | Implemented password verification in `login()` |
| `src/services/auth.service.ts` | Store password hash in `register()` |
| `src/utils/jwt.util.ts` | Added unique `jti` claim to refresh tokens |
| `tests/integration/auth.api.test.ts` | Updated test expectations |

**Database Migration:**
```typescript
// Migration: 1739947200000-AddPasswordHashToProfile
ALTER TABLE profiles ADD COLUMN password_hash VARCHAR(255);
```

**Default Credentials:**
```
Email: admin@inventra.local
Password: admin123
```

---

## Part 2: Frontend Implementation Guide

### 2.1 Authentication Flow

The frontend should implement the following authentication flow:

```
┌─────────────┐     POST /login      ┌─────────────┐
│   Frontend  │ ───────────────────> │   Backend   │
└─────────────┘     {email,password}  └─────────────┘
       │                                  │
       │                                  │
       │     200 OK {                     │
       │       tokens: {                  │
       │         accessToken,              │
       │         refreshToken             │
       │       },                         │
       │       profile: {...}             │
       │     }                            │
       │ <────────────────────────────────┤
       │                                  │
       │  Store tokens in cookies:        │
       │  - access_token (httpOnly)       │
       │  - refresh_token (httpOnly)      │
       │                                  │
```

### 2.2 Frontend Authentication Implementation

#### 2.2.1 Login Page

**File:** `app/sign-in/page.tsx`

```typescript
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from '@/lib/store';
import { login } from '@/lib/store/slices/authSlice';
import { AppDispatch } from '@/lib/store';

export default function SignInPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await dispatch(login({ email, password }));

      if (login.fulfilled.match(result)) {
        router.push('/dashboard');
      } else {
        setError('Invalid email or password');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full mt-1 px-3 py-2 border rounded"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full mt-1 px-3 py-2 border rounded"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2 px-4 bg-blue-600 text-white rounded disabled:bg-blue-300"
      >
        {loading ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  );
}
```

#### 2.2.2 Auth Slice (Redux)

**File:** `lib/store/slices/authSlice.ts`

```typescript
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../index';

interface LoginCredentials {
  email: string;
  password: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
  error: string | null;
}

interface User {
  id: string;
  email: string;
  displayName: string;
  role: 'ADMIN' | 'MANAGER' | 'WAREHOUSE_STAFF';
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }: LoginCredentials, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important for cookies
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle 401 Unauthorized (wrong password)
        if (response.status === 401) {
          return rejectWithValue('Invalid email or password');
        }
        return rejectWithValue(data.error || 'Login failed');
      }

      // Backend returns: { success, data: { tokens, profile } }
      return {
        user: data.data.profile,
        tokens: data.data.tokens,
      };
    } catch (error) {
      return rejectWithValue('Network error. Please check your connection.');
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      // Get refresh token from cookie
      const response = await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ refreshToken: '' }), // Server gets from cookie
      });

      if (!response.ok) {
        return rejectWithValue('Logout failed');
      }

      return true;
    } catch (error) {
      return rejectWithValue('Network error');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    isAuthenticated: false,
    user: null,
    loading: false,
    error: null,
  } as AuthState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login pending
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      // Login fulfilled
      .addCase(login.fulfilled, (state, action) => {
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.loading = false;
        state.error = null;
      })
      // Login rejected
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
        state.user = null;
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.isAuthenticated = false;
        state.user = null;
      });
  },
});

export const { clearError } = authSlice.actions;
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated;
export const selectUser = (state: RootState) => state.auth.user;
export const selectAuthLoading = (state: RootState) => state.auth.loading;
export const selectAuthError = (state: RootState) => state.auth.error;

export default authSlice.reducer;
```

#### 2.2.3 Axios Instance with Token Refresh

**File:** `lib/axios/axiosInstance.ts`

```typescript
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  withCredentials: true, // Important for cookies
});

// Request interceptor - adds access token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = Cookies.get('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handles token refresh
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // If error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Attempt to refresh token
        const refreshToken = Cookies.get('refresh_token');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        }, {
          withCredentials: true,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data.data;

        // Update cookies (httpOnly cookies should be set by server via Set-Cookie header)
        Cookies.set('access_token', accessToken);

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // Refresh failed - redirect to login
        Cookies.remove('access_token');
        Cookies.remove('refresh_token');
        window.location.href = '/sign-in';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
```

### 2.3 Error Handling for Authentication

#### Error Response Mapping

| Status Code | Error Message | User Action |
|-------------|---------------|-------------|
| 401 | Invalid credentials | Check email/password |
| 401 | Account is inactive | Contact administrator |
| 500 | Internal server error | Try again later |
| 0 (network) | Network error | Check connection |

#### Error Display Component

```typescript
// components/AuthError.tsx
interface AuthErrorProps {
  error: string | null;
  onClose?: () => void;
}

export function AuthError({ error, onClose }: AuthErrorProps) {
  if (!error) return null;

  const getErrorMessage = (err: string): { message: string; type: 'error' | 'warning' } => {
    if (err.includes('Invalid') || err.includes('credentials')) {
      return { message: 'Invalid email or password', type: 'error' };
    }
    if (err.includes('inactive')) {
      return { message: 'Your account has been deactivated', type: 'warning' };
    }
    if (err.includes('Network')) {
      return { message: 'Connection failed. Please check your internet', type: 'warning' };
    }
    return { message: err, type: 'error' };
  };

  const { message, type } = getErrorMessage(error);

  return (
    <div className={`p-4 rounded-md ${type === 'error' ? 'bg-red-50 text-red-800' : 'bg-yellow-50 text-yellow-800'}`}>
      <div className="flex">
        <div className="flex-shrink-0">
          {type === 'error' ? (
            <XCircleIcon className="h-5 w-5 text-red-400" />
          ) : (
            <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
          )}
        </div>
        <div className="ml-3">
          <p className="text-sm font-medium">{message}</p>
        </div>
        {onClose && (
          <div className="ml-auto pl-3">
            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
              <span className="sr-only">Dismiss</span>
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
```

### 2.4 Testing Authentication Flow

#### Manual Testing Checklist

- [ ] Login with correct credentials → Success, redirect to dashboard
- [ ] Login with wrong password → 401 error, display error message
- [ ] Login with non-existent email → 401 error
- [ ] Access protected route without login → Redirect to sign-in
- [ ] Access protected route with valid token → Success
- [ ] Token expires during session → Auto-refresh, continue session
- [ ] Logout → Tokens cleared, redirect to sign-in
- [ ] Refresh token fails → Redirect to sign-in

#### Automated Tests

```typescript
// tests/auth/auth.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SignInPage } from '@/app/sign-in/page';

describe('Authentication', () => {
  it('should display error for wrong password', async () => {
    render(<SignInPage />);

    await userEvent.type(screen.getByLabelText(/email/i), 'admin@inventra.local');
    await userEvent.type(screen.getByLabelText(/password/i), 'wrongpassword');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument();
    });
  });

  it('should redirect to dashboard on successful login', async () => {
    render(<SignInPage />);

    await userEvent.type(screen.getByLabelText(/email/i), 'admin@inventra.local');
    await userEvent.type(screen.getByLabelText(/password/i), 'admin123');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(window.location.pathname).toBe('/dashboard');
    });
  });
});
```

---

## Part 3: API Response Format Updates

### 3.1 Login Response Format

The backend now returns the following format for login:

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
      "email": "admin@inventra.local",
      "displayName": "Admin",
      "role": "ADMIN",
      "phoneNumber": null,
      "avatarUrl": null,
      "isActive": true
    }
  }
}
```

### 3.2 Error Response Format

```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

---

## Part 4: Deployment Checklist

### Backend Deployment

- [ ] Run database migration: `npm run migration:run`
- [ ] Seed admin user: `npm run seed:admin`
- [ ] Set `JWT_SECRET` environment variable
- [ ] Set `DATABASE_URL` to production database
- [ ] Run tests: `npm test`

### Frontend Deployment

- [ ] Update `NEXT_PUBLIC_API_URL` to production backend URL
- [ ] Set cookie domain for production (if using subdomains)
- [ ] Enable HTTPS only for cookies in production
- [ ] Test authentication flow with production backend

---

## Part 5: Security Considerations

### Frontend Security Best Practices

1. **Cookie Security:**
   - Use `httpOnly` cookies for tokens (prevent XSS)
   - Use `secure` flag for HTTPS only
   - Set `sameSite` to `strict` or `lax`

2. **Token Management:**
   - Clear tokens on logout
   - Implement auto-refresh for expiring access tokens
   - Redirect to login on 401 errors

3. **Password Requirements:**
   - Communicate password requirements to users
   - Implement client-side validation
   - Show password strength indicator

### Backend Security Best Practices

1. **Rate Limiting:**
   ```typescript
   // Recommended: Add rate limiting to login endpoint
   import rateLimit from 'express-rate-limit';

   const loginLimiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 5, // 5 attempts per window
     skipSuccessfulRequests: true,
   });

   router.post('/login', loginLimiter, authController.login);
   ```

2. **Account Lockout:**
   ```typescript
   // Recommended: Track failed login attempts
   interface FailedLogin {
     email: string;
     attempts: number;
     lastAttempt: Date;
     lockedUntil?: Date;
   }
   ```

---

## Files Summary

### Backend Files Modified (v1.2.0)
- `src/entities/Profile.entity.ts`
- `src/services/auth.service.ts`
- `src/utils/jwt.util.ts`
- `tests/integration/auth.api.test.ts`
- `src/migrations/1739947200000-AddPasswordHashToProfile.ts`
- `src/seeds/admin.seed.ts`
- `src/scripts/migration-runner.ts`

### Frontend Files to Implement
- `app/sign-in/page.tsx`
- `lib/store/slices/authSlice.ts`
- `lib/axios/axiosInstance.ts`
- `components/AuthError.tsx`
- `middleware.ts` (route protection)

---

## Notes

- Password verification is now required for all local authentication
- Supabase authentication users must have `passwordHash` set or use external auth
- Refresh tokens now include `jti` claim for uniqueness
- Default admin password should be changed in production

---

**Document Version:** 1.1
**Last Updated:** 2026-02-19
**Generated by:** System Analyst
