import 'express';
import { UserRole } from './enums';

declare global {
  namespace Express {
    export interface Request {
      user?: {
        id: string;
        email: string;
        role: UserRole;
        profileId?: string;
      };
    }
  }
}

export {};
