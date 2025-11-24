const { body, param, query } = require('express-validator');
const { User } = require('../models');

const authValidator = {
  // Registration validation
  register: [
    body('firstName')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('First name must be between 2 and 50 characters')
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage('First name can only contain letters and spaces'),

    body('lastName')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Last name must be between 2 and 50 characters')
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage('Last name can only contain letters and spaces'),

    body('email')
      .isEmail()
      .withMessage('Please provide a valid email address')
      .normalizeEmail()
      .custom(async (email) => {
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
          throw new Error('Email address is already registered');
        }
        return true;
      }),

    body('password')
      .isLength({ min: 8, max: 128 })
      .withMessage('Password must be between 8 and 128 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),

    body('confirmPassword')
      .custom((value, { req }) => {
        if (value !== req.body.password) {
          throw new Error('Password confirmation does not match password');
        }
        return true;
      }),

    body('phone')
      .optional()
      .isMobilePhone()
      .withMessage('Please provide a valid phone number'),

    body('role')
      .optional()
      .isIn(['student', 'instructor'])
      .withMessage('Role must be either student or instructor')
  ],

  // Login validation
  login: [
    body('email')
      .isEmail()
      .withMessage('Please provide a valid email address')
      .normalizeEmail(),

    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],

  // Refresh token validation
  refreshToken: [
    body('refreshToken')
      .notEmpty()
      .withMessage('Refresh token is required')
      .isLength({ min: 10 })
      .withMessage('Invalid refresh token format')
  ],

  // Forgot password validation
  forgotPassword: [
    body('email')
      .isEmail()
      .withMessage('Please provide a valid email address')
      .normalizeEmail()
      .custom(async (email) => {
        const user = await User.findOne({ where: { email } });
        if (!user) {
          throw new Error('No account found with this email address');
        }
        return true;
      })
  ],

  // Reset password validation
  resetPassword: [
    body('token')
      .notEmpty()
      .withMessage('Reset token is required')
      .isLength({ min: 10 })
      .withMessage('Invalid reset token'),

    body('password')
      .isLength({ min: 8, max: 128 })
      .withMessage('Password must be between 8 and 128 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),

    body('confirmPassword')
      .custom((value, { req }) => {
        if (value !== req.body.password) {
          throw new Error('Password confirmation does not match password');
        }
        return true;
      })
  ],

  // Verify email validation
  verifyEmail: [
    body('token')
      .notEmpty()
      .withMessage('Verification token is required')
      .isLength({ min: 10 })
      .withMessage('Invalid verification token')
  ],

  // Change password validation
  changePassword: [
    body('currentPassword')
      .notEmpty()
      .withMessage('Current password is required'),

    body('newPassword')
      .isLength({ min: 8, max: 128 })
      .withMessage('New password must be between 8 and 128 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .withMessage('New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),

    body('confirmPassword')
      .custom((value, { req }) => {
        if (value !== req.body.newPassword) {
          throw new Error('Password confirmation does not match new password');
        }
        return true;
      })
  ],

  // Update profile validation
  updateProfile: [
    body('firstName')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('First name must be between 2 and 50 characters')
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage('First name can only contain letters and spaces'),

    body('lastName')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Last name must be between 2 and 50 characters')
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage('Last name can only contain letters and spaces'),

    body('phone')
      .optional()
      .isMobilePhone()
      .withMessage('Please provide a valid phone number'),

    body('bio')
      .optional()
      .isLength({ max: 500 })
      .withMessage('Bio cannot exceed 500 characters')
  ],

  // Two-factor auth setup validation
  setupTwoFactor: [
    body('method')
      .isIn(['app', 'sms', 'email'])
      .withMessage('Two-factor method must be app, sms, or email'),

    body('phone')
      .if(body('method').equals('sms'))
      .isMobilePhone()
      .withMessage('Valid phone number is required for SMS two-factor authentication')
  ],

  // Two-factor auth verification validation
  verifyTwoFactor: [
    body('code')
      .isLength({ min: 6, max: 6 })
      .withMessage('Two-factor code must be 6 digits')
      .isNumeric()
      .withMessage('Two-factor code must contain only numbers'),

    body('token')
      .optional()
      .isLength({ min: 10 })
      .withMessage('Invalid token format')
  ],

  // Logout validation
  logout: [
    body('refreshToken')
      .optional()
      .isLength({ min: 10 })
      .withMessage('Invalid refresh token format')
  ],

  // User ID parameter validation
  userId: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('User ID must be a positive integer')
      .toInt()
  ],

  // Token parameter validation
  token: [
    param('token')
      .isLength({ min: 10 })
      .withMessage('Invalid token format')
  ],

  // Pagination query validation
  pagination: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer')
      .toInt(),

    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
      .toInt()
  ]
};

module.exports = authValidator;
