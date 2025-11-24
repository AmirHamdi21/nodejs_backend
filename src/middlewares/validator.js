const { body, param, query, validationResult } = require('express-validator');
const { ValidationError } = require('../exceptions');

/**
 * Middleware to handle validation results
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const validationErrors = errors.array().map(error => ({
      field: error.param,
      message: error.msg,
      value: error.value
    }));

    return next(new ValidationError('Validation failed', validationErrors));
  }
  next();
};

/**
 * Validate MongoDB ObjectId format (for future extensions)
 */
const validateObjectId = (field) => {
  return param(field).isMongoId().withMessage(`${field} must be a valid ObjectId`);
};

/**
 * Sanitize input data
 */
const sanitizeInput = (field) => {
  return body(field).trim().escape();
};

/**
 * Validate email format
 */
const validateEmail = (field = 'email') => {
  return body(field)
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address');
};

/**
 * Validate password strength
 */
const validatePassword = (field = 'password') => {
  return body(field)
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number');
};

/**
 * Validate date format
 */
const validateDate = (field) => {
  return body(field)
    .isISO8601()
    .withMessage(`${field} must be a valid date in ISO 8601 format`);
};

/**
 * Validate enum values
 */
const validateEnum = (field, allowedValues) => {
  return body(field)
    .isIn(allowedValues)
    .withMessage(`${field} must be one of: ${allowedValues.join(', ')}`);
};

/**
 * Validate URL format
 */
const validateUrl = (field) => {
  return body(field)
    .isURL()
    .withMessage(`${field} must be a valid URL`);
};

/**
 * Validate numeric value
 */
const validateNumeric = (field, options = {}) => {
  let validator = body(field).isNumeric().withMessage(`${field} must be a number`);

  if (options.min !== undefined) {
    validator = validator.isInt({ min: options.min }).withMessage(`${field} must be at least ${options.min}`);
  }

  if (options.max !== undefined) {
    validator = validator.isInt({ max: options.max }).withMessage(`${field} must be at most ${options.max}`);
  }

  return validator;
};

/**
 * Validate string length
 */
const validateLength = (field, options = {}) => {
  let validator = body(field).isLength(options).withMessage(
    `${field} must be between ${options.min || 0} and ${options.max || 'unlimited'} characters`
  );

  return validator;
};

/**
 * Validate required field
 */
const validateRequired = (field) => {
  return body(field)
    .notEmpty()
    .withMessage(`${field} is required`);
};

/**
 * Validate optional field
 */
const validateOptional = (field) => {
  return body(field).optional();
};

/**
 * Custom validation for user registration
 */
const validateUserRegistration = [
  validateRequired('firstName'),
  validateLength('firstName', { min: 2, max: 50 }),
  sanitizeInput('firstName'),

  validateRequired('lastName'),
  validateLength('lastName', { min: 2, max: 50 }),
  sanitizeInput('lastName'),

  validateEmail('email'),
  validateRequired('email'),

  validatePassword('password'),
  validateRequired('password'),

  validateOptional('phone'),
  body('phone').optional().isMobilePhone().withMessage('Please provide a valid phone number'),

  validateOptional('dateOfBirth'),
  body('dateOfBirth').optional().isISO8601().withMessage('Please provide a valid date of birth'),

  validateOptional('bio'),
  validateLength('bio', { max: 500 }),
  sanitizeInput('bio')
];

/**
 * Custom validation for user login
 */
const validateUserLogin = [
  validateEmail('email'),
  validateRequired('email'),

  validateRequired('password'),
  validateLength('password', { min: 1 })
];

/**
 * Custom validation for password reset
 */
const validatePasswordReset = [
  validateEmail('email'),
  validateRequired('email')
];

/**
 * Custom validation for password update
 */
const validatePasswordUpdate = [
  validateRequired('currentPassword'),
  validatePassword('newPassword'),
  validateRequired('newPassword'),

  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match new password');
      }
      return true;
    })
];

/**
 * Custom validation for course creation
 */
const validateCourseCreation = [
  validateRequired('title'),
  validateLength('title', { min: 3, max: 200 }),
  sanitizeInput('title'),

  validateRequired('description'),
  validateLength('description', { min: 10, max: 2000 }),
  sanitizeInput('description'),

  validateOptional('category'),
  validateLength('category', { max: 50 }),
  sanitizeInput('category'),

  validateOptional('level'),
  validateEnum('level', ['beginner', 'intermediate', 'advanced']),

  validateOptional('duration'),
  validateNumeric('duration', { min: 1 }),

  validateOptional('price'),
  validateNumeric('price', { min: 0 }),

  validateOptional('maxStudents'),
  validateNumeric('maxStudents', { min: 1 }),

  validateOptional('startDate'),
  validateDate('startDate'),

  validateOptional('endDate'),
  validateDate('endDate'),

  body('endDate').optional().custom((value, { req }) => {
    if (req.body.startDate && value && new Date(value) <= new Date(req.body.startDate)) {
      throw new Error('End date must be after start date');
    }
    return true;
  })
];

module.exports = {
  validate,
  validateObjectId,
  sanitizeInput,
  validateEmail,
  validatePassword,
  validateDate,
  validateEnum,
  validateUrl,
  validateNumeric,
  validateLength,
  validateRequired,
  validateOptional,
  validateUserRegistration,
  validateUserLogin,
  validatePasswordReset,
  validatePasswordUpdate,
  validateCourseCreation
};
