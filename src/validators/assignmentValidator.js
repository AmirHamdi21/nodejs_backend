const { body, param, query } = require('express-validator');

/**
 * Validation rules for getting assignments
 */
const validateGetAssignments = [
  query('courseId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Course ID must be a positive integer'),

  query('status')
    .optional()
    .isIn(['active', 'draft', 'archived'])
    .withMessage('Invalid status'),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
];

/**
 * Validation rules for getting assignment by ID
 */
const validateGetAssignmentById = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Assignment ID must be a positive integer')
];

/**
 * Validation rules for creating assignment
 */
const validateCreateAssignment = [
  body('courseId')
    .isInt({ min: 1 })
    .withMessage('Course ID must be a positive integer'),

  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),

  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),

  body('dueDate')
    .isISO8601()
    .withMessage('Invalid due date')
    .custom((value) => {
      const dueDate = new Date(value);
      const now = new Date();
      if (dueDate <= now) {
        throw new Error('Due date must be in the future');
      }
      return true;
    }),

  body('maxScore')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Maximum score must be a non-negative integer'),

  body('instructions')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Instructions must not exceed 5000 characters'),

  body('attachments')
    .optional()
    .isArray()
    .withMessage('Attachments must be an array'),

  body('rubric')
    .optional()
    .isArray()
    .withMessage('Rubric must be an array')
];

/**
 * Validation rules for updating assignment
 */
const validateUpdateAssignment = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Assignment ID must be a positive integer'),

  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),

  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid due date')
    .custom((value) => {
      const dueDate = new Date(value);
      const now = new Date();
      if (dueDate <= now) {
        throw new Error('Due date must be in the future');
      }
      return true;
    }),

  body('maxScore')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Maximum score must be a non-negative integer'),

  body('instructions')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Instructions must not exceed 5000 characters'),

  body('attachments')
    .optional()
    .isArray()
    .withMessage('Attachments must be an array'),

  body('rubric')
    .optional()
    .isArray()
    .withMessage('Rubric must be an array')
];

/**
 * Validation rules for assignment operations (delete, publish)
 */
const validateAssignmentOperation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Assignment ID must be a positive integer')
];

/**
 * Validation rules for submitting assignment
 */
const validateSubmitAssignment = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Assignment ID must be a positive integer'),

  body('content')
    .optional()
    .trim()
    .isLength({ max: 10000 })
    .withMessage('Content must not exceed 10000 characters'),

  body('submissionType')
    .isIn(['file', 'text', 'both'])
    .withMessage('Invalid submission type')
];

/**
 * Validation rules for getting assignment submissions
 */
const validateGetAssignmentSubmissions = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Assignment ID must be a positive integer'),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),

  query('status')
    .optional()
    .isIn(['submitted', 'graded', 'late'])
    .withMessage('Invalid submission status')
];

/**
 * Validation rules for getting user's submission
 */
const validateGetMySubmission = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Assignment ID must be a positive integer')
];

/**
 * Validation rules for grading submission
 */
const validateGradeSubmission = [
  param('assignmentId')
    .isInt({ min: 1 })
    .withMessage('Assignment ID must be a positive integer'),

  param('submissionId')
    .isInt({ min: 1 })
    .withMessage('Submission ID must be a positive integer'),

  body('score')
    .isFloat({ min: 0 })
    .withMessage('Score must be a non-negative number'),

  body('feedback')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Feedback must not exceed 2000 characters'),

  body('rubricScores')
    .optional()
    .isArray()
    .withMessage('Rubric scores must be an array')
];

/**
 * Validation rules for getting course assignments
 */
const validateGetCourseAssignments = [
  param('courseId')
    .isInt({ min: 1 })
    .withMessage('Course ID must be a positive integer'),

  query('status')
    .optional()
    .isIn(['active', 'draft', 'archived'])
    .withMessage('Invalid status')
];

/**
 * Validation rules for getting assignment statistics
 */
const validateGetAssignmentStats = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Assignment ID must be a positive integer')
];

module.exports = {
  validateGetAssignments,
  validateGetAssignmentById,
  validateCreateAssignment,
  validateUpdateAssignment,
  validateAssignmentOperation,
  validateSubmitAssignment,
  validateGetAssignmentSubmissions,
  validateGetMySubmission,
  validateGradeSubmission,
  validateGetCourseAssignments,
  validateGetAssignmentStats
};
