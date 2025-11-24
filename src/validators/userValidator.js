const { body, param, query } = require('express-validator');

/**
 * Validation rules for getting users list
 */
const validateGetUsers = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),

  query('search')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Search query must not be empty'),

  query('role')
    .optional()
    .isIn(['admin', 'instructor', 'student'])
    .withMessage('Invalid role'),

  query('status')
    .optional()
    .isIn(['active', 'inactive', 'suspended'])
    .withMessage('Invalid status'),

  query('sortBy')
    .optional()
    .isIn(['createdAt', 'firstName', 'lastName', 'email'])
    .withMessage('Invalid sort field'),

  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc')
];

/**
 * Validation rules for getting user by ID
 */
const validateGetUserById = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer')
];

/**
 * Validation rules for updating user
 */
const validateUpdateUser = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer'),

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
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio must not exceed 500 characters'),

  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date of birth')
    .custom((value) => {
      const birthDate = new Date(value);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 13) {
        throw new Error('You must be at least 13 years old');
      }
      return true;
    })
];

/**
 * Validation rules for updating user status
 */
const validateUpdateUserStatus = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer'),

  body('status')
    .isIn(['active', 'inactive', 'suspended'])
    .withMessage('Invalid status'),

  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reason must not exceed 500 characters')
];

/**
 * Validation rules for updating user role
 */
const validateUpdateUserRole = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer'),

  body('role')
    .isIn(['admin', 'instructor', 'student'])
    .withMessage('Invalid role')
];

/**
 * Validation rules for bulk user actions
 */
const validateBulkUserAction = [
  body('action')
    .isIn(['activate', 'deactivate', 'suspend', 'delete', 'change_role'])
    .withMessage('Invalid action'),

  body('userIds')
    .isArray({ min: 1 })
    .withMessage('At least one user ID is required'),

  body('userIds.*')
    .isInt({ min: 1 })
    .withMessage('User IDs must be positive integers'),

  body('role')
    .optional()
    .isIn(['admin', 'instructor', 'student'])
    .withMessage('Invalid role'),

  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reason must not exceed 500 characters')
];

/**
 * Validation rules for user export
 */
const validateUserExport = [
  query('format')
    .optional()
    .isIn(['csv', 'json'])
    .withMessage('Format must be csv or json'),

  query('role')
    .optional()
    .isIn(['admin', 'instructor', 'student'])
    .withMessage('Invalid role'),

  query('status')
    .optional()
    .isIn(['active', 'inactive', 'suspended'])
    .withMessage('Invalid status'),

  query('dateFrom')
    .optional()
    .isISO8601()
    .withMessage('Invalid date from'),

  query('dateTo')
    .optional()
    .isISO8601()
    .withMessage('Invalid date to')
];

/**
 * Validation rules for getting instructors
 */
const validateGetInstructors = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('Limit must be between 1 and 20'),

  query('search')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Search query must not be empty')
];

/**
 * Validation rules for getting enrolled students
 */
const validateGetEnrolledStudents = [
  query('courseId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Course ID must be a positive integer'),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
];

module.exports = {
  validateGetUsers,
  validateGetUserById,
  validateUpdateUser,
  validateUpdateUserStatus,
  validateUpdateUserRole,
  validateBulkUserAction,
  validateUserExport,
  validateGetInstructors,
  validateGetEnrolledStudents
};
