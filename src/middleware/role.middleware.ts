import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../types/enums';
import { forbiddenResponse } from '../utils/apiResponse.util';

/**
 * Check if user has required role
 * @param roles - Array of allowed roles
 */
export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      forbiddenResponse(res, 'Authentication required');
      return;
    }

    if (!roles.includes(req.user.role)) {
      forbiddenResponse(
        res,
        `Requires ${roles.join(' or ')} role`,
      );
      return;
    }

    next();
  };
}

/**
 * Check if user is admin
 */
export const requireAdmin = requireRole(UserRole.ADMIN);

/**
 * Check if user is admin or manager
 */
export const requireAdminOrManager = requireRole(
  UserRole.ADMIN,
  UserRole.MANAGER,
);

/**
 * Check if user can access resource (owner or admin)
 */
export function requireOwnerOrAdmin(ownerIdField: string = 'id') {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      forbiddenResponse(res, 'Authentication required');
      return;
    }

    const resourceOwnerId = req.params[ownerIdField] || req.body[ownerIdField];

    // Admin can access everything
    if (req.user.role === UserRole.ADMIN) {
      next();
      return;
    }

    // User can access their own resources
    if (req.user.profileId === resourceOwnerId || req.user.id === resourceOwnerId) {
      next();
      return;
    }

    forbiddenResponse(res, 'Access denied');
  };
}
