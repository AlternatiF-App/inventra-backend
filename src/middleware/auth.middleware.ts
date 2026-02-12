import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.util';
import { unauthorizedResponse } from '../utils/apiResponse.util';

/**
 * Verify JWT token and attach user to request
 */
export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      unauthorizedResponse(res, 'Missing or invalid authorization header');
      return;
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);

    req.user = {
      id: payload.id,
      email: payload.email,
      role: payload.role as any,
      profileId: payload.profileId,
    };

    next();
  } catch (error) {
    unauthorizedResponse(res, 'Invalid or expired token');
  }
}

/**
 * Optional auth - attach user if token is valid, but don't require it
 */
export function optionalAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const payload = verifyToken(token);

      req.user = {
        id: payload.id,
        email: payload.email,
        role: payload.role as any,
        profileId: payload.profileId,
      };
    }

    next();
  } catch (error) {
    // Continue without user context
    next();
  }
}
