const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken, optionalAuth } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { validate } = require('../middlewares/validator');
const {
  validateUserRegistration,
  validateUserLogin,
  validatePasswordReset,
  validatePasswordUpdate
} = require('../middlewares/validator');
const {
  authLimiter,
  passwordResetLimiter,
  emailVerificationLimiter
} = require('../middlewares/rateLimiter');

// Import validation rules
const { body } = require('express-validator');

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */
router.post('/register',
  authLimiter,
  validateUserRegistration,
  validate,
  authController.register
);

/**
 * @route POST /api/auth/login
 * @desc Authenticate user and get tokens
 * @access Public
 */
router.post('/login',
  authLimiter,
  validateUserLogin,
  validate,
  authController.login
);

/**
 * @route POST /api/auth/logout
 * @desc Logout user and invalidate session
 * @access Private
 */
router.post('/logout',
  authenticateToken,
  authController.logout
);

/**
 * @route POST /api/auth/refresh-token
 * @desc Refresh access token using refresh token
 * @access Private
 */
router.post('/refresh-token',
  body('refreshToken').notEmpty().withMessage('Refresh token is required'),
  validate,
  authController.refreshToken
);

/**
 * @route POST /api/auth/forgot-password
 * @desc Send password reset email
 * @access Public
 */
router.post('/forgot-password',
  passwordResetLimiter,
  validatePasswordReset,
  validate,
  authController.forgotPassword
);

/**
 * @route POST /api/auth/reset-password
 * @desc Reset password using reset token
 * @access Public
 */
router.post('/reset-password',
  passwordResetLimiter,
  [
    body('token').notEmpty().withMessage('Reset token is required'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
    body('confirmPassword')
      .custom((value, { req }) => {
        if (value !== req.body.password) {
          throw new Error('Password confirmation does not match password');
        }
        return true;
      })
  ],
  validate,
  authController.resetPassword
);

/**
 * @route POST /api/auth/verify-email
 * @desc Verify user email address
 * @access Public
 */
router.post('/verify-email',
  emailVerificationLimiter,
  [
    body('token').notEmpty().withMessage('Verification token is required')
  ],
  validate,
  authController.verifyEmail
);

/**
 * @route POST /api/auth/resend-verification
 * @desc Resend email verification token
 * @access Private
 */
router.post('/resend-verification',
  authenticateToken,
  emailVerificationLimiter,
  authController.resendVerification
);

/**
 * @route GET /api/auth/me
 * @desc Get current authenticated user profile
 * @access Private
 */
router.get('/me',
  authenticateToken,
  authController.getCurrentUser
);

/**
 * @route PUT /api/auth/profile
 * @desc Update user profile
 * @access Private
 */
router.put('/profile',
  authenticateToken,
  [
    body('firstName').optional().trim().isLength({ min: 2, max: 50 }).withMessage('First name must be between 2 and 50 characters'),
    body('lastName').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Last name must be between 2 and 50 characters'),
    body('phone').optional().isMobilePhone().withMessage('Please provide a valid phone number'),
    body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio must not exceed 500 characters'),
    body('dateOfBirth').optional().isISO8601().withMessage('Please provide a valid date of birth')
  ],
  validate,
  authController.updateProfile
);

/**
 * @route PUT /api/auth/change-password
 * @desc Change user password
 * @access Private
 */
router.put('/change-password',
  authenticateToken,
  validatePasswordUpdate,
  validate,
  authController.changePassword
);

/**
 * @route POST /api/auth/setup-2fa
 * @desc Setup two-factor authentication
 * @access Private
 */
router.post('/setup-2fa',
  authenticateToken,
  authController.setupTwoFactorAuth
);

/**
 * @route POST /api/auth/verify-2fa
 * @desc Verify two-factor authentication code
 * @access Private
 */
router.post('/verify-2fa',
  authenticateToken,
  [
    body('code').isLength({ min: 6, max: 6 }).isNumeric().withMessage('2FA code must be 6 digits')
  ],
  validate,
  authController.verifyTwoFactorAuth
);

/**
 * @route DELETE /api/auth/disable-2fa
 * @desc Disable two-factor authentication
 * @access Private
 */
router.delete('/disable-2fa',
  authenticateToken,
  authController.disableTwoFactorAuth
);

/**
 * @route GET /api/auth/sessions
 * @desc Get user active sessions
 * @access Private
 */
router.get('/sessions',
  authenticateToken,
  authController.getUserSessions
);

/**
 * @route DELETE /api/auth/sessions/:sessionId
 * @desc Terminate specific session
 * @access Private
 */
router.delete('/sessions/:sessionId',
  authenticateToken,
  authController.terminateSession
);

/**
 * @route DELETE /api/auth/sessions
 * @desc Terminate all user sessions except current
 * @access Private
 */
router.delete('/sessions',
  authenticateToken,
  authController.terminateAllSessions
);

module.exports = router;
