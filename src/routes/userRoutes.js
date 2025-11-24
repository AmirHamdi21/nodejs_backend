const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { requireRole, requireOwnershipOrAdmin } = require('../middlewares/roleMiddleware');
const { validate } = require('../middlewares/validator');
const { apiLimiter } = require('../middlewares/rateLimiter');
const { profileImageUpload } = require('../middlewares/uploadMiddleware');

// Import validation rules
const { body, param, query } = require('express-validator');

/**
 * @route GET /api/users
 * @desc Get all users (admin only)
 * @access Private (Admin)
 */
router.get('/',
  authenticateToken,
  requireRole('admin'),
  apiLimiter,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('search').optional().trim().isLength({ min: 1 }).withMessage('Search query must not be empty'),
    query('role').optional().isIn(['admin', 'instructor', 'student']).withMessage('Invalid role'),
    query('status').optional().isIn(['active', 'inactive', 'suspended']).withMessage('Invalid status'),
    query('sortBy').optional().isIn(['createdAt', 'firstName', 'lastName', 'email']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc')
  ],
  validate,
  userController.getUsers
);

/**
 * @route GET /api/users/:id
 * @desc Get user by ID (admin or self)
 * @access Private (Admin or Owner)
 */
router.get('/:id',
  authenticateToken,
  requireOwnershipOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer')
  ],
  validate,
  userController.getUserById
);

/**
 * @route PUT /api/users/:id
 * @desc Update user (admin or self)
 * @access Private (Admin or Owner)
 */
router.put('/:id',
  authenticateToken,
  requireOwnershipOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer'),
    body('firstName').optional().trim().isLength({ min: 2, max: 50 }).withMessage('First name must be between 2 and 50 characters'),
    body('lastName').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Last name must be between 2 and 50 characters'),
    body('phone').optional().isMobilePhone().withMessage('Please provide a valid phone number'),
    body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio must not exceed 500 characters'),
    body('dateOfBirth').optional().isISO8601().withMessage('Please provide a valid date of birth')
  ],
  validate,
  userController.updateUser
);

/**
 * @route DELETE /api/users/:id
 * @desc Delete user (admin only)
 * @access Private (Admin)
 */
router.delete('/:id',
  authenticateToken,
  requireRole('admin'),
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer')
  ],
  validate,
  userController.deleteUser
);

/**
 * @route PUT /api/users/:id/status
 * @desc Update user status (admin only)
 * @access Private (Admin)
 */
router.put('/:id/status',
  authenticateToken,
  requireRole('admin'),
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer'),
    body('status').isIn(['active', 'inactive', 'suspended']).withMessage('Invalid status'),
    body('reason').optional().trim().isLength({ max: 500 }).withMessage('Reason must not exceed 500 characters')
  ],
  validate,
  userController.updateUserStatus
);

/**
 * @route PUT /api/users/:id/role
 * @desc Update user role (admin only)
 * @access Private (Admin)
 */
router.put('/:id/role',
  authenticateToken,
  requireRole('admin'),
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer'),
    body('role').isIn(['admin', 'instructor', 'student']).withMessage('Invalid role')
  ],
  validate,
  userController.updateUserRole
);

/**
 * @route POST /api/users/:id/profile-image
 * @desc Upload profile image (admin or self)
 * @access Private (Admin or Owner)
 */
router.post('/:id/profile-image',
  authenticateToken,
  requireOwnershipOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer')
  ],
  validate,
  profileImageUpload,
  userController.uploadProfileImage
);

/**
 * @route DELETE /api/users/:id/profile-image
 * @desc Delete profile image (admin or self)
 * @access Private (Admin or Owner)
 */
router.delete('/:id/profile-image',
  authenticateToken,
  requireOwnershipOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer')
  ],
  validate,
  userController.deleteProfileImage
);

/**
 * @route GET /api/users/stats/overview
 * @desc Get user statistics (admin only)
 * @access Private (Admin)
 */
router.get('/stats/overview',
  authenticateToken,
  requireRole('admin'),
  apiLimiter,
  userController.getUserStats
);

/**
 * @route GET /api/users/instructors
 * @desc Get all instructors
 * @access Private (Authenticated users)
 */
router.get('/instructors/list',
  authenticateToken,
  apiLimiter,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 20 }).withMessage('Limit must be between 1 and 20'),
    query('search').optional().trim().isLength({ min: 1 }).withMessage('Search query must not be empty')
  ],
  validate,
  userController.getInstructors
);

/**
 * @route GET /api/users/students
 * @desc Get students enrolled in instructor's courses (instructor only)
 * @access Private (Instructor)
 */
router.get('/students/enrolled',
  authenticateToken,
  requireRole('instructor'),
  apiLimiter,
  [
    query('courseId').optional().isInt({ min: 1 }).withMessage('Course ID must be a positive integer'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
  ],
  validate,
  userController.getEnrolledStudents
);

/**
 * @route POST /api/users/bulk-action
 * @desc Perform bulk actions on users (admin only)
 * @access Private (Admin)
 */
router.post('/bulk-action',
  authenticateToken,
  requireRole('admin'),
  apiLimiter,
  [
    body('action').isIn(['activate', 'deactivate', 'suspend', 'delete', 'change_role']).withMessage('Invalid action'),
    body('userIds').isArray({ min: 1 }).withMessage('At least one user ID is required'),
    body('userIds.*').isInt({ min: 1 }).withMessage('User IDs must be positive integers'),
    body('role').optional().isIn(['admin', 'instructor', 'student']).withMessage('Invalid role'),
    body('reason').optional().trim().isLength({ max: 500 }).withMessage('Reason must not exceed 500 characters')
  ],
  validate,
  userController.bulkUserAction
);

/**
 * @route GET /api/users/export
 * @desc Export users data (admin only)
 * @access Private (Admin)
 */
router.get('/export',
  authenticateToken,
  requireRole('admin'),
  apiLimiter,
  [
    query('format').optional().isIn(['csv', 'json']).withMessage('Format must be csv or json'),
    query('role').optional().isIn(['admin', 'instructor', 'student']).withMessage('Invalid role'),
    query('status').optional().isIn(['active', 'inactive', 'suspended']).withMessage('Invalid status'),
    query('dateFrom').optional().isISO8601().withMessage('Invalid date from'),
    query('dateTo').optional().isISO8601().withMessage('Invalid date to')
  ],
  validate,
  userController.exportUsers
);

module.exports = router;
