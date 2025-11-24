const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { authenticateToken, optionalAuth } = require('../middlewares/authMiddleware');
const { requireRole, requireCourseInstructorOrAdmin } = require('../middlewares/roleMiddleware');
const { validate } = require('../middlewares/validator');
const { apiLimiter, courseCreationLimiter } = require('../middlewares/rateLimiter');
const { materialUpload, materialMultipleUpload } = require('../middlewares/uploadMiddleware');

// Import validation rules
const { body, param, query } = require('express-validator');

/**
 * @route GET /api/courses
 * @desc Get all courses (with filtering and pagination)
 * @access Public (authenticated users see more details)
 */
router.get('/',
  optionalAuth,
  apiLimiter,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('category').optional().trim().isLength({ min: 1 }).withMessage('Category must not be empty'),
    query('level').optional().isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid level'),
    query('instructor').optional().isInt({ min: 1 }).withMessage('Instructor ID must be a positive integer'),
    query('search').optional().trim().isLength({ min: 1 }).withMessage('Search query must not be empty'),
    query('status').optional().isIn(['draft', 'published', 'archived']).withMessage('Invalid status'),
    query('sortBy').optional().isIn(['createdAt', 'title', 'price', 'rating', 'enrollmentCount']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
    query('minPrice').optional().isFloat({ min: 0 }).withMessage('Minimum price must be a non-negative number'),
    query('maxPrice').optional().isFloat({ min: 0 }).withMessage('Maximum price must be a non-negative number')
  ],
  validate,
  courseController.getCourses
);

/**
 * @route GET /api/courses/:id
 * @desc Get course by ID
 * @access Public
 */
router.get('/:id',
  optionalAuth,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer')
  ],
  validate,
  courseController.getCourseById
);

/**
 * @route POST /api/courses
 * @desc Create new course (instructors only)
 * @access Private (Instructor)
 */
router.post('/',
  authenticateToken,
  requireRole('instructor'),
  courseCreationLimiter,
  require('../middlewares/validator').validateCourseCreation,
  validate,
  courseController.createCourse
);

/**
 * @route PUT /api/courses/:id
 * @desc Update course (instructor or admin)
 * @access Private (Course Instructor or Admin)
 */
router.put('/:id',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer'),
    body('title').optional().trim().isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
    body('description').optional().trim().isLength({ min: 10, max: 2000 }).withMessage('Description must be between 10 and 2000 characters'),
    body('category').optional().trim().isLength({ max: 50 }).withMessage('Category must not exceed 50 characters'),
    body('level').optional().isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid level'),
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
    body('maxStudents').optional().isInt({ min: 1 }).withMessage('Maximum students must be at least 1'),
    body('startDate').optional().isISO8601().withMessage('Invalid start date'),
    body('endDate').optional().isISO8601().withMessage('Invalid end date')
  ],
  validate,
  courseController.updateCourse
);

/**
 * @route DELETE /api/courses/:id
 * @desc Delete course (instructor or admin)
 * @access Private (Course Instructor or Admin)
 */
router.delete('/:id',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer')
  ],
  validate,
  courseController.deleteCourse
);

/**
 * @route PUT /api/courses/:id/publish
 * @desc Publish course (instructor or admin)
 * @access Private (Course Instructor or Admin)
 */
router.put('/:id/publish',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer')
  ],
  validate,
  courseController.publishCourse
);

/**
 * @route PUT /api/courses/:id/archive
 * @desc Archive course (instructor or admin)
 * @access Private (Course Instructor or Admin)
 */
router.put('/:id/archive',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer')
  ],
  validate,
  courseController.archiveCourse
);

/**
 * @route POST /api/courses/:id/enroll
 * @desc Enroll in course
 * @access Private (Students)
 */
router.post('/:id/enroll',
  authenticateToken,
  requireRole('student'),
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer')
  ],
  validate,
  courseController.enrollInCourse
);

/**
 * @route DELETE /api/courses/:id/enroll
 * @desc Unenroll from course
 * @access Private (Students)
 */
router.delete('/:id/enroll',
  authenticateToken,
  requireRole('student'),
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer')
  ],
  validate,
  courseController.unenrollFromCourse
);

/**
 * @route GET /api/courses/:id/enrollments
 * @desc Get course enrollments (instructor or admin)
 * @access Private (Course Instructor or Admin)
 */
router.get('/:id/enrollments',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('status').optional().isIn(['enrolled', 'in_progress', 'completed', 'dropped']).withMessage('Invalid enrollment status')
  ],
  validate,
  courseController.getCourseEnrollments
);

/**
 * @route POST /api/courses/:id/materials
 * @desc Upload course materials (instructor or admin)
 * @access Private (Course Instructor or Admin)
 */
router.post('/:id/materials',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer')
  ],
  validate,
  materialMultipleUpload,
  courseController.uploadMaterials
);

/**
 * @route GET /api/courses/:id/materials
 * @desc Get course materials
 * @access Private (Enrolled students or instructor)
 */
router.get('/:id/materials',
  authenticateToken,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer')
  ],
  validate,
  courseController.getCourseMaterials
);

/**
 * @route DELETE /api/courses/:id/materials/:materialId
 * @desc Delete course material (instructor or admin)
 * @access Private (Course Instructor or Admin)
 */
router.delete('/:id/materials/:materialId',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer'),
    param('materialId').isInt({ min: 1 }).withMessage('Material ID must be a positive integer')
  ],
  validate,
  courseController.deleteMaterial
);

/**
 * @route GET /api/courses/categories
 * @desc Get course categories
 * @access Public
 */
router.get('/meta/categories',
  apiLimiter,
  courseController.getCategories
);

/**
 * @route GET /api/courses/stats/overview
 * @desc Get course statistics (admin only)
 * @access Private (Admin)
 */
router.get('/stats/overview',
  authenticateToken,
  requireRole('admin'),
  apiLimiter,
  courseController.getCourseStats
);

/**
 * @route GET /api/courses/:id/stats
 * @desc Get course statistics (instructor or admin)
 * @access Private (Course Instructor or Admin)
 */
router.get('/:id/stats',
  authenticateToken,
  requireCourseInstructorOrAdmin,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer')
  ],
  validate,
  courseController.getCourseDetailedStats
);

/**
 * @route POST /api/courses/:id/rate
 * @desc Rate course (enrolled students only)
 * @access Private (Enrolled Students)
 */
router.post('/:id/rate',
  authenticateToken,
  requireRole('student'),
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('review').optional().trim().isLength({ max: 1000 }).withMessage('Review must not exceed 1000 characters')
  ],
  validate,
  courseController.rateCourse
);

/**
 * @route GET /api/courses/:id/reviews
 * @desc Get course reviews
 * @access Public
 */
router.get('/:id/reviews',
  optionalAuth,
  apiLimiter,
  [
    param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 20 }).withMessage('Limit must be between 1 and 20')
  ],
  validate,
  courseController.getCourseReviews
);

module.exports = router;
