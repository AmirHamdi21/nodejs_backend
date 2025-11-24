const { sendError } = require('../utils/responseUtil');
const roleRepository = require('../repositories/roleRepository');

class RoleMiddleware {
  /**
   * Check if user has required roles
   * @param {string[]} requiredRoles - Array of required role names
   * @param {boolean} requireAll - Whether user needs all roles or just one
   * @returns {Function} Middleware function
   */
  requireRoles(requiredRoles = [], requireAll = false) {
    return async (req, res, next) => {
      try {
        if (!req.user) {
          return sendError(res, 'Authentication required', null, 401);
        }

        const userRoles = req.user.Roles?.map(role => role.name) || [];

        // Admin can access everything
        if (userRoles.includes('admin')) {
          return next();
        }

        if (requireAll) {
          // User must have ALL required roles
          const hasAllRoles = requiredRoles.every(role => userRoles.includes(role));
          if (!hasAllRoles) {
            return sendError(res, `Requires all of these roles: ${requiredRoles.join(', ')}`, null, 403);
          }
        } else {
          // User must have at least ONE of the required roles
          const hasAnyRole = requiredRoles.some(role => userRoles.includes(role));
          if (!hasAnyRole) {
            return sendError(res, `Requires one of these roles: ${requiredRoles.join(', ')}`, null, 403);
          }
        }

        next();
      } catch (error) {
        next(error);
      }
    };
  }

  /**
   * Check if user has specific role
   * @param {string} roleName - Required role name
   * @returns {Function} Middleware function
   */
  requireRole(roleName) {
    return this.requireRoles([roleName], false);
  }

  /**
   * Allow only admin users
   * @returns {Function} Middleware function
   */
  requireAdmin() {
    return this.requireRole('admin');
  }

  /**
   * Allow only instructors and admins
   * @returns {Function} Middleware function
   */
  requireInstructorOrAdmin() {
    return this.requireRoles(['instructor', 'admin'], false);
  }

  /**
   * Allow only students, instructors, and admins
   * @returns {Function} Middleware function
   */
  requireStudentOrHigher() {
    return this.requireRoles(['student', 'instructor', 'admin'], false);
  }

  /**
   * Check if user has required permissions
   * @param {string[]} requiredPermissions - Array of required permission names
   * @param {boolean} requireAll - Whether user needs all permissions or just one
   * @returns {Function} Middleware function
   */
  requirePermissions(requiredPermissions = [], requireAll = true) {
    return async (req, res, next) => {
      try {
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

        // Admin can do everything
        if (req.user.Roles?.some(role => role.name === 'admin')) {
          return next();
        }

        if (requireAll) {
          // User must have ALL required permissions
          const hasAllPermissions = requiredPermissions.every(permission =>
            userPermissions.includes(permission)
          );
          if (!hasAllPermissions) {
            return sendError(res, `Requires all of these permissions: ${requiredPermissions.join(', ')}`, null, 403);
          }
        } else {
          // User must have at least ONE of the required permissions
          const hasAnyPermission = requiredPermissions.some(permission =>
            userPermissions.includes(permission)
          );
          if (!hasAnyPermission) {
            return sendError(res, `Requires one of these permissions: ${requiredPermissions.join(', ')}`, null, 403);
          }
        }

        next();
      } catch (error) {
        next(error);
      }
    };
  }

  /**
   * Check if user has specific permission
   * @param {string} permissionName - Required permission name
   * @returns {Function} Middleware function
   */
  requirePermission(permissionName) {
    return this.requirePermissions([permissionName], true);
  }

  /**
   * Check if user owns the resource or has required role/permission
   * @param {string} resourceUserIdField - Field name containing user ID in request
   * @param {string[]} overrideRoles - Roles that can override ownership check
   * @param {string[]} overridePermissions - Permissions that can override ownership check
   * @returns {Function} Middleware function
   */
  requireOwnershipOrPermission(resourceUserIdField = 'userId', overrideRoles = [], overridePermissions = []) {
    return async (req, res, next) => {
      try {
        if (!req.user) {
          return sendError(res, 'Authentication required', null, 401);
        }

        const resourceUserId = req.params[resourceUserIdField] || req.body[resourceUserIdField];
        const currentUserId = req.user.id;
        const userRoles = req.user.Roles?.map(role => role.name) || [];
        const userPermissions = [];

        req.user.Roles?.forEach(role => {
          role.Permissions?.forEach(permission => {
            if (!userPermissions.includes(permission.name)) {
              userPermissions.push(permission.name);
            }
          });
        });

        // Admin can access everything
        if (userRoles.includes('admin')) {
          return next();
        }

        // Check if user has override roles
        const hasOverrideRole = overrideRoles.some(role => userRoles.includes(role));
        if (hasOverrideRole) {
          return next();
        }

        // Check if user has override permissions
        const hasOverridePermission = overridePermissions.some(permission =>
          userPermissions.includes(permission)
        );
        if (hasOverridePermission) {
          return next();
        }

        // Check ownership
        if (resourceUserId && resourceUserId == currentUserId) {
          return next();
        }

        return sendError(res, 'Access denied: insufficient permissions or ownership', null, 403);
      } catch (error) {
        next(error);
      }
    };
  }

  /**
   * Require ownership of resource
   * @param {string} resourceUserIdField - Field name containing user ID in request
   * @returns {Function} Middleware function
   */
  requireOwnership(resourceUserIdField = 'userId') {
    return this.requireOwnershipOrPermission(resourceUserIdField, [], []);
  }

  /**
   * Require ownership or admin role
   * @param {string} resourceUserIdField - Field name containing user ID in request
   * @returns {Function} Middleware function
   */
  requireOwnershipOrAdmin(resourceUserIdField = 'userId') {
    return this.requireOwnershipOrPermission(resourceUserIdField, ['admin'], []);
  }

  /**
   * Require ownership or instructor/admin role
   * @param {string} resourceUserIdField - Field name containing user ID in request
   * @returns {Function} Middleware function
   */
  requireOwnershipOrInstructor(resourceUserIdField = 'userId') {
    return this.requireOwnershipOrPermission(resourceUserIdField, ['instructor', 'admin'], []);
  }

  /**
   * Dynamic role checking based on request parameters
   * @param {Function} roleChecker - Function that returns required roles based on request
   * @returns {Function} Middleware function
   */
  dynamicRoleCheck(roleChecker) {
    return async (req, res, next) => {
      try {
        if (!req.user) {
          return sendError(res, 'Authentication required', null, 401);
        }

        const requiredRoles = roleChecker(req);
        if (!Array.isArray(requiredRoles)) {
          return sendError(res, 'Invalid role checker function', null, 500);
        }

        const userRoles = req.user.Roles?.map(role => role.name) || [];

        // Admin can access everything
        if (userRoles.includes('admin')) {
          return next();
        }

        const hasRequiredRole = requiredRoles.some(role => userRoles.includes(role));
        if (!hasRequiredRole) {
          return sendError(res, `Access denied: requires one of ${requiredRoles.join(', ')}`, null, 403);
        }

        next();
      } catch (error) {
        next(error);
      }
    };
  }

  /**
   * Context-aware permission checking
   * @param {Function} permissionChecker - Function that returns required permissions based on context
   * @returns {Function} Middleware function
   */
  contextAwarePermissionCheck(permissionChecker) {
    return async (req, res, next) => {
      try {
        if (!req.user) {
          return sendError(res, 'Authentication required', null, 401);
        }

        const requiredPermissions = permissionChecker(req);
        if (!Array.isArray(requiredPermissions)) {
          return sendError(res, 'Invalid permission checker function', null, 500);
        }

        const userPermissions = [];
        req.user.Roles?.forEach(role => {
          role.Permissions?.forEach(permission => {
            if (!userPermissions.includes(permission.name)) {
              userPermissions.push(permission.name);
            }
          });
        });

        // Admin can do everything
        if (req.user.Roles?.some(role => role.name === 'admin')) {
          return next();
        }

        const hasAllPermissions = requiredPermissions.every(permission =>
          userPermissions.includes(permission)
        );

        if (!hasAllPermissions) {
          return sendError(res, `Access denied: missing required permissions`, null, 403);
        }

        next();
      } catch (error) {
        next(error);
      }
    };
  }

  /**
   * Check role hierarchy (higher roles can access lower role resources)
   * @param {string} targetRole - The role level being accessed
   * @param {Object} hierarchy - Role hierarchy definition
   * @returns {Function} Middleware function
   */
  checkRoleHierarchy(targetRole, hierarchy = { admin: 3, instructor: 2, student: 1 }) {
    return async (req, res, next) => {
      try {
        if (!req.user) {
          return sendError(res, 'Authentication required', null, 401);
        }

        const userRoles = req.user.Roles?.map(role => role.name) || [];
        const userLevel = Math.max(...userRoles.map(role => hierarchy[role] || 0));
        const targetLevel = hierarchy[targetRole] || 0;

        // Admin can access everything
        if (userRoles.includes('admin')) {
          return next();
        }

        // User level must be >= target level
        if (userLevel < targetLevel) {
          return sendError(res, `Access denied: insufficient role level`, null, 403);
        }

        next();
      } catch (error) {
        next(error);
      }
    };
  }

  /**
   * Rate limiting based on role
   * @param {Object} limits - Rate limits per role
   * @returns {Function} Middleware function
   */
  roleBasedRateLimit(limits = {}) {
    return (req, res, next) => {
      if (!req.user) {
        return sendError(res, 'Authentication required', null, 401);
      }

      const userRoles = req.user.Roles?.map(role => role.name) || [];
      const userRole = userRoles.includes('admin') ? 'admin' :
                      userRoles.includes('instructor') ? 'instructor' : 'student';

      const limit = limits[userRole] || limits.default || 100;

      // This would integrate with your rate limiter
      // For now, just pass through
      req.rateLimit = limit;
      next();
    };
  }

  /**
   * Log role-based access attempts
   * @param {string} action - Action being performed
   * @returns {Function} Middleware function
   */
  logRoleAccess(action) {
    return (req, res, next) => {
      const logData = {
        action,
        userId: req.user?.id,
        userRoles: req.user?.Roles?.map(role => role.name) || [],
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString(),
        path: req.path,
        method: req.method,
        params: req.params,
        query: req.query
      };

      // Log to console in development
      if (process.env.NODE_ENV === 'development') {
        console.log(`Role Access: ${action}`, logData);
      }

      // In production, log to monitoring service
      // logger.info('Role Access', logData);

      next();
    };
  }
}

module.exports = new RoleMiddleware();
