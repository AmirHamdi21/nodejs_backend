const authService = require('../services/authService');
const userService = require('../services/userService');
const jwtService = require('../services/jwtService');
const emailService = require('../services/emailService');
const { sendSuccess, sendError } = require('../utils/responseUtil');
const { validationResult } = require('express-validator');
const UserProfileDto = require('../dto/auth/UserProfileDto');
const LoginDto = require('../dto/auth/LoginDto');
const RegisterDto = require('../dto/auth/RegisterDto');
const PasswordResetDto = require('../dto/auth/PasswordResetDto');

class AuthController {
  /**
   * Register a new user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async register(req, res, next) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Validation failed', errors.array(), 400);
      }

      const registerDto = new RegisterDto(req.body);
      const result = await authService.register(registerDto, {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      const userProfile = new UserProfileDto(result.user);
      const responseData = {
        user: userProfile.toObject(),
        message: 'Registration successful. Please check your email to verify your account.'
      };

      sendSuccess(res, responseData, 'User registered successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * User login
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async login(req, res, next) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Validation failed', errors.array(), 400);
      }

      const loginDto = new LoginDto({
        ...req.body,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      const result = await authService.login(loginDto);

      const userProfile = new UserProfileDto(result.user);
      const responseData = {
        user: userProfile.toObject(),
        tokens: result.tokens,
        session: {
          id: result.session.id,
          expiresAt: result.session.expiresAt
        }
      };

      sendSuccess(res, responseData, 'Login successful');
    } catch (error) {
      next(error);
    }
  }

  /**
   * User logout
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async logout(req, res, next) {
    try {
      const refreshToken = req.body.refreshToken;
      const userId = req.user?.id;

      if (refreshToken) {
        await authService.logout(refreshToken);
      } else if (userId) {
        await authService.logoutAllSessions(userId);
      }

      sendSuccess(res, null, 'Logout successful');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Refresh access token
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async refreshToken(req, res, next) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Validation failed', errors.array(), 400);
      }

      const { refreshToken } = req.body;
      const result = await jwtService.refreshToken(refreshToken);

      const responseData = {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        expiresIn: result.expiresIn,
        tokenType: 'Bearer'
      };

      sendSuccess(res, responseData, 'Token refreshed successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Request password reset
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async forgotPassword(req, res, next) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Validation failed', errors.array(), 400);
      }

      const { email } = req.body;
      await authService.forgotPassword(email, {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      sendSuccess(res, null, 'Password reset email sent successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Reset password using token
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async resetPassword(req, res, next) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Validation failed', errors.array(), 400);
      }

      const resetDto = new PasswordResetDto(req.body);
      await authService.resetPassword(resetDto, {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      sendSuccess(res, null, 'Password reset successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Verify email address
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async verifyEmail(req, res, next) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Validation failed', errors.array(), 400);
      }

      const { token } = req.body;
      const result = await authService.verifyEmail(token);

      const userProfile = new UserProfileDto(result.user);
      const responseData = {
        user: userProfile.toObject(),
        message: 'Email verified successfully'
      };

      sendSuccess(res, responseData, 'Email verified successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current user profile
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async getProfile(req, res, next) {
    try {
      const userId = req.user.id;
      const user = await userService.getUserById(userId);

      if (!user) {
        return sendError(res, 'User not found', null, 404);
      }

      const userProfile = new UserProfileDto(user);
      sendSuccess(res, userProfile.toObject(), 'Profile retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user profile
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async updateProfile(req, res, next) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Validation failed', errors.array(), 400);
      }

      const userId = req.user.id;
      const updateData = req.body;

      const user = await userService.updateUser(userId, updateData);
      const userProfile = new UserProfileDto(user);

      sendSuccess(res, userProfile.toObject(), 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Change user password
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async changePassword(req, res, next) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Validation failed', errors.array(), 400);
      }

      const userId = req.user.id;
      const { currentPassword, newPassword } = req.body;

      await authService.changePassword(userId, currentPassword, newPassword);

      sendSuccess(res, null, 'Password changed successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Setup two-factor authentication
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async setupTwoFactor(req, res, next) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Validation failed', errors.array(), 400);
      }

      const userId = req.user.id;
      const { method, phone } = req.body;

      const result = await authService.setupTwoFactor(userId, method, phone);

      sendSuccess(res, result, 'Two-factor authentication setup successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Verify two-factor authentication code
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async verifyTwoFactor(req, res, next) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Validation failed', errors.array(), 400);
      }

      const userId = req.user.id;
      const { code, token } = req.body;

      const result = await authService.verifyTwoFactor(userId, code, token);

      sendSuccess(res, result, 'Two-factor authentication verified successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Disable two-factor authentication
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async disableTwoFactor(req, res, next) {
    try {
      const userId = req.user.id;

      await authService.disableTwoFactor(userId);

      sendSuccess(res, null, 'Two-factor authentication disabled successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user sessions
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async getSessions(req, res, next) {
    try {
      const userId = req.user.id;
      const sessions = await authService.getUserSessions(userId);

      const responseData = sessions.map(session => ({
        id: session.id,
        ipAddress: session.ipAddress,
        userAgent: session.userAgent,
        createdAt: session.createdAt,
        expiresAt: session.expiresAt,
        isActive: session.isActive,
        lastActivity: session.updatedAt
      }));

      sendSuccess(res, responseData, 'Sessions retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Revoke a specific session
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async revokeSession(req, res, next) {
    try {
      const userId = req.user.id;
      const sessionId = req.params.sessionId;

      await authService.revokeSession(userId, sessionId);

      sendSuccess(res, null, 'Session revoked successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Revoke all user sessions except current
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async revokeAllSessions(req, res, next) {
    try {
      const userId = req.user.id;
      const currentSessionId = req.session?.id;

      await authService.revokeAllSessions(userId, currentSessionId);

      sendSuccess(res, null, 'All sessions revoked successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
