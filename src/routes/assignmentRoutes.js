const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { requireRole, requireCourseInstructorOrAdmin } = require('../middlewares/roleMiddleware');
const { validate } = require('../middlewares/validator');
const { apiLimiter, assignmentSubmissionLimiter } = require('../middlewares/rateLimiter');
const { assignmentUpload, assignmentMultipleUpload } = require('../middlewares/uploadMiddleware');

// Import validation rules
const { body, param, query } = require('express-validator');

/**
 * @route GET /api/assignments
 * @desc Get assignments (filtered by course/user)
 * @access Private
 */
router.get('/',
  authenticateToken,
  apiLimiter,
  [
    query('courseId').optional().isInt({ min: 1 }).withMessage('Course ID must be a positive integer'),
    query('status').optional().isIn(['active', 'draft', 'archived']).withMessage('Invalid status'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
  ],
  validate,
  assignmentController.getAssignments
);

/**
 * @route GET /api/assignments/:id
 * @desc Get assignment by ID
 * @access Private (Enrolled students or instructor)
 */
router.get('/:id',
  authenticateToken,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Assignment ID must be a positive integer')
  ],
  validate,
  assignmentController.getAssignmentById
);

/**
 * @route POST /api/assignments
 * @desc Create new assignment (instructor only)
 * @access Private (Instructor)
 */
router.post('/',
  authenticateToken,
  requireRole('instructor'),
  apiLimiter,
  [
    body('courseId').isInt({ min: 1 }).withMessage('Course ID must be a positive integer'),
    body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
    body('description').trim().isLength({ min: 10, max: 2000 }).withMessage('Description must be between 10 and 2000 characters'),
    body('dueDate').isISO8601().withMessage('Invalid due date'),
    body('maxScore').optional().isInt({ min: 0 }).withMessage('Maximum score must be a non-negative integer'),
    body('instructions').optional().trim().isLength({ max: 5000 }).withMessage('Instructions must not exceed 5000 characters')
  ],
  validate,
  assignmentController.createAssignment
);

/**
 * @route PUT /api/assignments/:id
 * @desc Update assignment (instructor only)
 * @access Private (Course Instructor)
 */
router.put('/:id',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Assignment ID must be a positive integer'),
    body('title').optional().trim().isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
    body('description').optional().trim().isLength({ min: 10, max: 2000 }).withMessage('Description must be between 10 and 2000 characters'),
    body('dueDate').optional().isISO8601().withMessage('Invalid due date'),
    body('maxScore').optional().isInt({ min: 0 }).withMessage('Maximum score must be a non-negative integer'),
    body('instructions').optional().trim().isLength({ max: 5000 }).withMessage('Instructions must not exceed 5000 characters')
  ],
  validate,
  assignmentController.updateAssignment
);

/**
 * @route DELETE /api/assignments/:id
 * @desc Delete assignment (instructor only)
 * @access Private (Course Instructor)
 */
router.delete('/:id',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Assignment ID must be a positive integer')
  ],
  validate,
  assignmentController.deleteAssignment
);

/**
 * @route POST /api/assignments/:id/submit
 * @desc Submit assignment (students only)
 * @access Private (Students)
 */
router.post('/:id/submit',
  authenticateToken,
  requireRole('student'),
  assignmentSubmissionLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Assignment ID must be a positive integer'),
    body('content').optional().trim().isLength({ max: 10000 }).withMessage('Content must not exceed 10000 characters'),
    body('submissionType').isIn(['file', 'text', 'both']).withMessage('Invalid submission type')
  ],
  validate,
  assignmentUpload,
  assignmentController.submitAssignment
);

/**
 * @route GET /api/assignments/:id/submissions
 * @desc Get assignment submissions (instructor only)
 * @access Private (Course Instructor)
 */
router.get('/:id/submissions',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Assignment ID must be a positive integer'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('status').optional().isIn(['submitted', 'graded', 'late']).withMessage('Invalid submission status')
  ],
  validate,
  assignmentController.getAssignmentSubmissions
);

/**
 * @route GET /api/assignments/:id/my-submission
 * @desc Get user's submission for assignment
 * @access Private (Students)
 */
router.get('/:id/my-submission',
  authenticateToken,
  requireRole('student'),
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Assignment ID must be a positive integer')
  ],
  validate,
  assignmentController.getMySubmission
);

/**
 * @route PUT /api/assignments/:assignmentId/submissions/:submissionId/grade
 * @desc Grade assignment submission (instructor only)
 * @access Private (Course Instructor)
 */
router.put('/:assignmentId/submissions/:submissionId/grade',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('assignmentId').isInt({ min: 1 }).withMessage('Assignment ID must be a positive integer'),
    param('submissionId').isInt({ min: 1 }).withMessage('Submission ID must be a positive integer'),
    body('score').isFloat({ min: 0 }).withMessage('Score must be a non-negative number'),
    body('feedback').optional().trim().isLength({ max: 2000 }).withMessage('Feedback must not exceed 2000 characters')
  ],
  validate,
  assignmentController.gradeSubmission
);

/**
 * @route PUT /api/assignments/:id/publish
 * @desc Publish assignment (instructor only)
 * @access Private (Course Instructor)
 */
router.put('/:id/publish',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Assignment ID must be a positive integer')
  ],
  validate,
  assignmentController.publishAssignment
);

/**
 * @route GET /api/assignments/course/:courseId
 * @desc Get assignments for specific course
 * @access Private (Enrolled students or instructor)
 */
router.get('/course/:courseId',
  authenticateToken,
  apiLimiter,
  [
    param('courseId').isInt({ min: 1 }).withMessage('Course ID must be a positive integer'),
    query('status').optional().isIn(['active', 'draft', 'archived']).withMessage('Invalid status')
  ],
  validate,
  assignmentController.getCourseAssignments
);

/**
 * @route GET /api/assignments/stats/:id
 * @desc Get assignment statistics (instructor only)
 * @access Private (Course Instructor)
 */
router.get('/stats/:id',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Assignment ID must be a positive integer')
  ],
  validate,
  assignmentController.getAssignmentStats
);

module.exports = router;
