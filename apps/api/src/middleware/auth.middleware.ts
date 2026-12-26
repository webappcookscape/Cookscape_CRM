import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { apiResponse } from '../utils/apiUtils.js';

export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('FATAL: JWT_SECRET environment variable is not defined.');
  }
  return secret;
};

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return apiResponse.error(res, 'Access denied. No token provided.', 401);
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return apiResponse.error(res, 'Access denied. Invalid token format.', 401);
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded; // Attach user payload to request
    next();
  } catch (error) {
    return apiResponse.error(res, 'Invalid or expired token.', 401);
  }
};

/**
 * Role-based access control middleware.
 * Must be used after `authenticate`.
 */
export const requireRole = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = req.user?.role;
    if (!role || !allowedRoles.includes(role)) {
      return apiResponse.error(res, 'Forbidden. Insufficient permissions.', 403);
    }
    next();
  };
};

/**
 * Verifies shared webhook secret via `x-webhook-secret` header or `secret` query param.
 */
export const verifyWebhookSecret = (req: Request, res: Response, next: NextFunction) => {
  const expectedSecret = process.env.WEBHOOK_SECRET;
  if (!expectedSecret) {
    return apiResponse.error(res, 'Webhook authentication is not configured on the server.', 503);
  }

  const providedSecret = req.headers['x-webhook-secret'] || req.query.secret;
  if (!providedSecret || String(providedSecret) !== expectedSecret) {
    return apiResponse.error(res, 'Unauthorized webhook request.', 401);
  }

  next();
};
