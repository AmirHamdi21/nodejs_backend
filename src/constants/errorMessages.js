/**
 * Error message constants for consistent error handling
 */

// Authentication errors
const AUTH_ERRORS = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  ACCOUNT_DISABLED: 'Your account has been disabled',
  ACCOUNT_SUSPENDED: 'Your account has been suspended',
  EMAIL_NOT_VERIFIED: 'Please verify your email address before logging in',
  INVALID_TOKEN: 'Invalid or expired token',
  TOKEN_EXPIRED: 'Token has expired',
  TOKEN_BLACKLISTED: 'Token has been revoked',
  INSUFFICIENT_PERMISSIONS: 'You do not have permission to perform this action',
  UNAUTHORIZED_ACCESS: 'Unauthorized access',
  SESSION_EXPIRED: 'Your session has expired. Please log in again',
  TOO_MANY_ATTEMPTS: 'Too many failed attempts. Please try again later',
  ACCOUNT_LOCKED: 'Account is temporarily locked due to security reasons',
  INVALID_RESET_TOKEN: 'Invalid or expired password reset token',
  PASSWORD_RESET_EXPIRED: 'Password reset link has expired',
  TWO_FA_REQUIRED: 'Two-factor authentication is required',
  INVALID_TWO_FA_CODE: 'Invalid two-factor authentication code',
  TWO_FA_SETUP_REQUIRED: 'Two-factor authentication setup is required'
};

// Validation errors
const VALIDATION_ERRORS = {
  REQUIRED_FIELD: 'This field is required',
  INVALID_EMAIL: 'Please provide a valid email address',
  INVALID_PASSWORD: 'Password must be at least 8 characters long and contain uppercase, lowercase, and number',
  PASSWORD_TOO_WEAK: 'Password is too weak. Please choose a stronger password',
  PASSWORDS_DONT_MATCH: 'Passwords do not match',
  INVALID_PHONE: 'Please provide a valid phone number',
  INVALID_DATE: 'Please provide a valid date',
  INVALID_URL: 'Please provide a valid URL',
  INVALID_FILE_TYPE: 'Invalid file type. Please upload a supported file format',
  FILE_TOO_LARGE: 'File size exceeds the maximum allowed limit',
  INVALID_FORMAT: 'Invalid format provided',
  VALUE_TOO_LONG: 'Value exceeds maximum allowed length',
  VALUE_TOO_SHORT: 'Value is below minimum required length',
  INVALID_RANGE: 'Value is outside the allowed range',
  DUPLICATE_VALUE: 'This value already exists',
  INVALID_SELECTION: 'Invalid selection provided'
};

// User management errors
const USER_ERRORS = {
  USER_NOT_FOUND: 'User not found',
  USER_ALREADY_EXISTS: 'A user with this email already exists',
  USER_CREATION_FAILED: 'Failed to create user account',
  USER_UPDATE_FAILED: 'Failed to update user information',
  USER_DELETION_FAILED: 'Failed to delete user account',
  PROFILE_UPDATE_FAILED: 'Failed to update profile',
  AVATAR_UPLOAD_FAILED: 'Failed to upload avatar',
  INVALID_USER_ID: 'Invalid user ID provided',
  USER_INACTIVE: 'User account is inactive'
};

// Course management errors
const COURSE_ERRORS = {
  COURSE_NOT_FOUND: 'Course not found',
  COURSE_ALREADY_EXISTS: 'A course with this title already exists',
  COURSE_CREATION_FAILED: 'Failed to create course',
  COURSE_UPDATE_FAILED: 'Failed to update course',
  COURSE_DELETION_FAILED: 'Failed to delete course',
  COURSE_PUBLISH_FAILED: 'Failed to publish course',
  COURSE_ARCHIVE_FAILED: 'Failed to archive course',
  INVALID_COURSE_ID: 'Invalid course ID provided',
  COURSE_FULL: 'Course is full. No more enrollments allowed',
  COURSE_NOT_AVAILABLE: 'Course is not available for enrollment',
  PREREQUISITE_NOT_MET: 'Course prerequisites not met',
  COURSE_ACCESS_DENIED: 'You do not have access to this course'
};

// Enrollment errors
const ENROLLMENT_ERRORS = {
  ENROLLMENT_NOT_FOUND: 'Enrollment not found',
  ALREADY_ENROLLED: 'You are already enrolled in this course',
  ENROLLMENT_FAILED: 'Failed to enroll in course',
  UNENROLLMENT_FAILED: 'Failed to unenroll from course',
  ENROLLMENT_CLOSED: 'Enrollment for this course is closed',
  MAX_ENROLLMENTS_REACHED: 'Maximum enrollment limit reached',
  ENROLLMENT_UPDATE_FAILED: 'Failed to update enrollment status',
  INVALID_ENROLLMENT_ID: 'Invalid enrollment ID provided'
};

// Assignment errors
const ASSIGNMENT_ERRORS = {
  ASSIGNMENT_NOT_FOUND: 'Assignment not found',
  ASSIGNMENT_CREATION_FAILED: 'Failed to create assignment',
  ASSIGNMENT_UPDATE_FAILED: 'Failed to update assignment',
  ASSIGNMENT_DELETION_FAILED: 'Failed to delete assignment',
  SUBMISSION_NOT_FOUND: 'Submission not found',
  SUBMISSION_FAILED: 'Failed to submit assignment',
  SUBMISSION_UPDATE_FAILED: 'Failed to update submission',
  LATE_SUBMISSION: 'Assignment submitted after due date',
  SUBMISSION_ALREADY_EXISTS: 'You have already submitted this assignment',
  INVALID_ASSIGNMENT_ID: 'Invalid assignment ID provided',
  ASSIGNMENT_ACCESS_DENIED: 'You do not have access to this assignment'
};

// Quiz errors
const QUIZ_ERRORS = {
  QUIZ_NOT_FOUND: 'Quiz not found',
  QUIZ_CREATION_FAILED: 'Failed to create quiz',
  QUIZ_UPDATE_FAILED: 'Failed to update quiz',
  QUIZ_DELETION_FAILED: 'Failed to delete quiz',
  QUIZ_ATTEMPT_NOT_FOUND: 'Quiz attempt not found',
  QUIZ_ALREADY_ATTEMPTED: 'You have already attempted this quiz',
  QUIZ_TIME_EXPIRED: 'Quiz time has expired',
  MAX_ATTEMPTS_REACHED: 'Maximum quiz attempts reached',
  QUIZ_NOT_AVAILABLE: 'Quiz is not available at this time',
  INVALID_QUIZ_ID: 'Invalid quiz ID provided',
  QUIZ_ACCESS_DENIED: 'You do not have access to this quiz'
};

// File upload errors
const FILE_ERRORS = {
  UPLOAD_FAILED: 'File upload failed',
  INVALID_FILE_TYPE: 'Unsupported file type',
  FILE_TOO_LARGE: 'File size exceeds limit',
  FILE_CORRUPTED: 'File appears to be corrupted',
  STORAGE_FULL: 'Storage space is full',
  FILE_NOT_FOUND: 'File not found',
  FILE_ACCESS_DENIED: 'Access to file is denied',
  INVALID_FILE_NAME: 'Invalid file name',
  FILE_PROCESSING_FAILED: 'Failed to process uploaded file'
};

// Database errors
const DATABASE_ERRORS = {
  CONNECTION_FAILED: 'Database connection failed',
  QUERY_FAILED: 'Database query failed',
  TRANSACTION_FAILED: 'Database transaction failed',
  RECORD_NOT_FOUND: 'Record not found in database',
  DUPLICATE_ENTRY: 'Duplicate entry found',
  FOREIGN_KEY_CONSTRAINT: 'Foreign key constraint violation',
  DATA_INTEGRITY_ERROR: 'Data integrity error'
};

// API errors
const API_ERRORS = {
  INVALID_REQUEST: 'Invalid request format',
  MISSING_PARAMETERS: 'Required parameters are missing',
  INVALID_PARAMETERS: 'Invalid parameter values provided',
  RATE_LIMIT_EXCEEDED: 'Rate limit exceeded. Please try again later',
  SERVICE_UNAVAILABLE: 'Service is temporarily unavailable',
  MAINTENANCE_MODE: 'System is under maintenance',
  VERSION_DEPRECATED: 'API version is deprecated',
  ENDPOINT_NOT_FOUND: 'API endpoint not found'
};

// Payment errors
const PAYMENT_ERRORS = {
  PAYMENT_FAILED: 'Payment processing failed',
  INVALID_PAYMENT_METHOD: 'Invalid payment method',
  PAYMENT_DECLINED: 'Payment was declined',
  INSUFFICIENT_FUNDS: 'Insufficient funds',
  PAYMENT_TIMEOUT: 'Payment request timed out',
  REFUND_FAILED: 'Refund processing failed',
  SUBSCRIPTION_EXPIRED: 'Subscription has expired',
  INVALID_COUPON: 'Invalid or expired coupon code'
};

// System errors
const SYSTEM_ERRORS = {
  INTERNAL_ERROR: 'Internal server error',
  SERVICE_UNAVAILABLE: 'Service is currently unavailable',
  MAINTENANCE_MODE: 'System is under maintenance',
  CONFIGURATION_ERROR: 'System configuration error',
  EXTERNAL_SERVICE_ERROR: 'External service error',
  CACHE_ERROR: 'Cache operation failed',
  LOGGING_ERROR: 'Logging operation failed'
};

// Email errors
const EMAIL_ERRORS = {
  EMAIL_SEND_FAILED: 'Failed to send email',
  EMAIL_NOT_CONFIGURED: 'Email service not configured',
  INVALID_EMAIL_ADDRESS: 'Invalid email address provided',
  EMAIL_BOUNCED: 'Email delivery failed (bounced)',
  EMAIL_SPAM: 'Email marked as spam',
  EMAIL_TEMPLATE_ERROR: 'Email template error'
};

// Security errors
const SECURITY_ERRORS = {
  SUSPICIOUS_ACTIVITY: 'Suspicious activity detected',
  IP_BLOCKED: 'IP address is blocked',
  BRUTE_FORCE_DETECTED: 'Brute force attack detected',
  SQL_INJECTION_ATTEMPT: 'SQL injection attempt detected',
  XSS_ATTEMPT: 'Cross-site scripting attempt detected',
  CSRF_ATTEMPT: 'Cross-site request forgery attempt detected',
  INVALID_SIGNATURE: 'Invalid request signature'
};

// Helper functions
const getErrorMessage = (errorCode, context = {}) => {
  // This function can be enhanced to support dynamic error messages with context
  const errorMessages = {
    ...AUTH_ERRORS,
    ...VALIDATION_ERRORS,
    ...USER_ERRORS,
    ...COURSE_ERRORS,
    ...ENROLLMENT_ERRORS,
    ...ASSIGNMENT_ERRORS,
    ...QUIZ_ERRORS,
    ...FILE_ERRORS,
    ...DATABASE_ERRORS,
    ...API_ERRORS,
    ...PAYMENT_ERRORS,
    ...SYSTEM_ERRORS,
    ...EMAIL_ERRORS,
    ...SECURITY_ERRORS
  };

  return errorMessages[errorCode] || 'An unexpected error occurred';
};

const formatValidationError = (field, rule, value = null) => {
  const messages = {
    required: `${field} is required`,
    email: `${field} must be a valid email address`,
    min: `${field} must be at least ${value} characters`,
    max: `${field} must not exceed ${value} characters`,
    numeric: `${field} must be a number`,
    date: `${field} must be a valid date`,
    url: `${field} must be a valid URL`,
    in: `${field} must be one of: ${value}`,
    unique: `${field} already exists`
  };

  return messages[rule] || `${field} is invalid`;
};

module.exports = {
  AUTH_ERRORS,
  VALIDATION_ERRORS,
  USER_ERRORS,
  COURSE_ERRORS,
  ENROLLMENT_ERRORS,
  ASSIGNMENT_ERRORS,
  QUIZ_ERRORS,
  FILE_ERRORS,
  DATABASE_ERRORS,
  API_ERRORS,
  PAYMENT_ERRORS,
  SYSTEM_ERRORS,
  EMAIL_ERRORS,
  SECURITY_ERRORS,
  getErrorMessage,
  formatValidationError
};
