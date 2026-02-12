import { Request, Response, NextFunction } from 'express';
import { validate, ValidationError } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { badRequestResponse } from '../utils/apiResponse.util';

/**
 * Validate request body against a DTO class
 */
export function validateBody(dtoClass: any) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const dto = plainToClass(dtoClass, req.body);

    const errors: ValidationError[] = await validate(dto);

    if (errors.length > 0) {
      const formattedErrors: Record<string, string[]> = {};

      for (const error of errors) {
        const constraints = error.constraints || {};
        formattedErrors[error.property] = Object.values(constraints);
      }

      badRequestResponse(res, 'Validation failed', formattedErrors);
      return;
    }

    // Replace request body with validated DTO
    req.body = dto;
    next();
  };
}

/**
 * Validate request query params against a DTO class
 */
export function validateQuery(dtoClass: any) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const dto = plainToClass(dtoClass, req.query);

    const errors: ValidationError[] = await validate(dto as object);

    if (errors.length > 0) {
      const formattedErrors: Record<string, string[]> = {};

      for (const error of errors) {
        const constraints = error.constraints || {};
        formattedErrors[error.property] = Object.values(constraints);
      }

      badRequestResponse(res, 'Query validation failed', formattedErrors);
      return;
    }

    // Replace request query with validated DTO
    req.query = dto as any;
    next();
  };
}
