const jwt = require('jsonwebtoken');
const { User, Role, Permission, Session } = require('../models');
const { sendError } = require('../utils/responseUtil');
const jwtService = require('../services/jwtService');
const sessionRepository = require('../repositories/sessionRepository');

class AuthMiddleware {
  /**
   * Authenticate JWT token
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async authenticate(req, res, next) {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.substring(7)
        : null;

      if (!token) {
        return sendError(res, 'Access token is required', null, 401);
      }

      // Verify token
      const decoded = jwtService.verifyAccessToken(token);

      // Check if session is active
      const session = await sessionRepository.findActiveByToken(token);
      if (!session) {
        return sendError(res, 'Session expired or invalid', null, 401);
      }

      // Get user with roles and permissions
      const user = await User.findByPk(decoded.userId, {
        include: [
          {
            model: Role,
            as: 'Roles',
            through: { attributes: [] },
            include: [
              {
                model: Permission,
                as: 'Permissions',
                through: { attributes: [] }
              }
            ]
          }
        ]
      });

      if (!user) {
        return sendError(res, 'User not found', null, 401);
      }

      if (user.status !== 'active') {
        return sendError(res, 'Account is not active', null, 401);
      }

      // Attach user and session to request
      req.user = user;
      req.session = session;
      req.token = token;

      // Update session activity
      await session.update({ updatedAt: new Date() });

      next();
    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        return sendError(res, 'Invalid token', null, 401);
      }
      if (error.name === 'TokenExpiredError') {
        return sendError(res, 'Token expired', null, 401);
      }
      next(error);
    }
  }

  /**
   * Optional authentication (doesn't fail if no token)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async optionalAuthenticate(req, res, next) {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.substring(7)
        : null;

      if (token) {
        const decoded = jwtService.verifyAccessToken(token);
        const session = await sessionRepository.findActiveByToken(token);

        if (session) {
          const user = await User.findByPk(decoded.userId, {
            include: [
              {
                model: Role,
                as: 'Roles',
                through: { attributes: [] },
                include: [
                  {
                    model: Permission,
                    as: 'Permissions',
                    through: { attributes: [] }
                  }
                ]
              }
            ]
          });

          if (user && user.status === 'active') {
            req.user = user;
            req.session = session;
            req.token = token;
            await session.update({ updatedAt: new Date() });
          }
        }
      }

      next();
    } catch (error) {
      // Don't fail for optional auth, just continue
      next();
    }
  }

  /**
   * Authorize based on roles
   * @param {string[]} allowedRoles - Array of allowed role names
   * @returns {Function} Middleware function
   */
  authorize(allowedRoles = []) {
    return (req, res, next) => {
      if (!req.user) {
        return sendError(res, 'Authentication required', null, 401);
      }

      const userRoles = req.user.Roles?.map(role => role.name) || [];

      // Check if user has admin role (admin can access everything)
      if (userRoles.includes('admin')) {
        return next();
      }

      // Check if user has any of the allowed roles
      const hasRequiredRole = allowedRoles.some(role => userRoles.includes(role));

      if (!hasRequiredRole) {
        return sendError(res, 'Insufficient permissions', null, 403);
      }

      next();
    };
  }

  /**
   * Authorize based on permissions
   * @param {string[]} requiredPermissions - Array of required permission names
   * @returns {Function} Middleware function
   */
  authorizePermission(requiredPermissions = []) {
    return (req, res, next) => {
      if (!req.user) {
        return sendError(res, 'Authentication required', null, 401);
      }

      const userPermissions = [];
      req.user.Roles?.forEach(role => {
        role.Permissions?.forEach(permission => {
          if (!userPermissions.includes(permission.name)) {
            userPermissions.push(permission.name);
          }
        });
      });

      // Check if user has admin role (admin can do everything)
      if (req.user.Roles?.some(role => role.name === 'admin')) {
        return next();
      }

      // Check if user has all required permissions
      const hasAllPermissions = requiredPermissions.every(permission =>
        userPermissions.includes(permission)
      );

      if (!hasAllPermissions) {
        return sendError(res, 'Insufficient permissions', null, 403);
      }

      next();
    };
  }

  /**
   * Check if user owns the resource or has admin role
   * @param {string} resourceUserIdField - Field name containing user ID in request params
   * @returns {Function} Middleware function
   */
  authorizeOwnerOrAdmin(resourceUserIdField = 'userId') {
    return (req, res, next) => {
      if (!req.user) {
        return sendError(res, 'Authentication required', null, 401);
      }

      const resourceUserId = req.params[resourceUserIdField];
      const currentUserId = req.user.id;
      const userRoles = req.user.Roles?.map(role => role.name) || [];

      // Allow if user is admin or owns the resource
      if (userRoles.includes('admin') || resourceUserId == currentUserId) {
        return next();
      }

      return sendError(res, 'Access denied', null, 403);
    };
  }

  /**
   * Check if user is active (not suspended/locked)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  checkActiveStatus(req, res, next) {
    if (!req.user) {
      return sendError(res, 'Authentication required', null, 401);
    }

    if (req.user.status !== 'active') {
      let message = 'Account is not active';

      switch (req.user.status) {
        case 'suspended':
          message = 'Account is suspended';
          break;
        case 'locked':
          message = 'Account is locked due to security reasons';
          break;
        case 'pending':
          message = 'Account is pending verification';
          break;
      }

      return sendError(res, message, null, 403);
    }

    next();
  }

  /**
   * Check if email is verified
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  requireEmailVerification(req, res, next) {
    if (!req.user) {
      return sendError(res, 'Authentication required', null, 401);
    }

    if (!req.user.emailVerified) {
      return sendError(res, 'Email verification required', null, 403);
    }

    next();
  }

  /**
   * Check if two-factor authentication is required and verified
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  requireTwoFactor(req, res, next) {
    if (!req.user) {
      return sendError(res, 'Authentication required', null, 401);
    }

    if (req.user.twoFactorEnabled && !req.twoFactorVerified) {
      return sendError(res, 'Two-factor authentication required', null, 403);
    }

    next();
  }

  /**
   * Rate limit based on user ID (more restrictive than IP-based)
   * @param {Object} options - Rate limit options
   * @returns {Function} Middleware function
   */
  userRateLimit(options = {}) {
    const limiter = rateLimiter.createLimiter({
      keyGenerator: (req) => req.user?.id || req.ip,
      ...options
    });

    return limiter;
  }

  /**
   * Log authentication events
   * @param {string} event - Event type
   * @returns {Function} Middleware function
   */
  logAuthEvent(event) {
    return (req, res, next) => {
      const logData = {
        event,
        userId: req.user?.id,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString(),
        path: req.path,
        method: req.method
      };

      // Log to console in development
      if (process.env.NODE_ENV === 'development') {
        console.log(`Auth Event: ${event}`, logData);
      }

      // In production, you might want to log to a service like Winston or external logging service
      // logger.info('Auth Event', logData);

      next();
    };
  }

  /**
   * Validate session freshness
   * @param {number} maxAgeMinutes - Maximum session age in minutes
   * @returns {Function} Middleware function
   */
  validateSessionFreshness(maxAgeMinutes = 480) { // 8 hours default
    return async (req, res, next) => {
      if (!req.session) {
        return sendError(res, 'Session not found', null, 401);
      }

      const sessionAge = Date.now() - new Date(req.session.createdAt).getTime();
      const maxAge = maxAgeMinutes * 60 * 1000;

      if (sessionAge > maxAge) {
        // Session too old, require re-authentication
        await req.session.update({ isActive: false });
        return sendError(res, 'Session expired, please login again', null, 401);
      }

      next();
    };
  }
}

module.exports = new AuthMiddleware();
