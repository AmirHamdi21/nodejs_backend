const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.AUTH_RATE_LIMIT || 5, // 5 requests per window
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many authentication attempts. Please try again later.',
      details: [],
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for admin users
    return req.user && req.user.roles && req.user.roles.some(role => role.name === 'admin');
  }
});

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.API_RATE_LIMIT || 100, // 100 requests per window
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Please try again later.',
      details: [],
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for admin users
    return req.user && req.user.roles && req.user.roles.some(role => role.name === 'admin');
  }
});

// File upload rate limiter
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: process.env.UPLOAD_RATE_LIMIT || 10, // 10 uploads per hour
  message: {
    success: false,
    error: {
      code: 'UPLOAD_RATE_LIMIT_EXCEEDED',
      message: 'Too many file uploads. Please try again later.',
      details: [],
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for admin and instructor users
    return req.user && req.user.roles && req.user.roles.some(role =>
      role.name === 'admin' || role.name === 'instructor'
    );
  }
});

// Password reset rate limiter
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: process.env.PASSWORD_RESET_RATE_LIMIT || 3, // 3 requests per hour
  message: {
    success: false,
    error: {
      code: 'PASSWORD_RESET_RATE_LIMIT_EXCEEDED',
      message: 'Too many password reset attempts. Please try again later.',
      details: [],
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Email verification rate limiter
const emailVerificationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: process.env.EMAIL_VERIFICATION_RATE_LIMIT || 5, // 5 requests per hour
  message: {
    success: false,
    error: {
      code: 'EMAIL_VERIFICATION_RATE_LIMIT_EXCEEDED',
      message: 'Too many email verification attempts. Please try again later.',
      details: [],
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Course creation rate limiter (for instructors)
const courseCreationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: process.env.COURSE_CREATION_RATE_LIMIT || 5, // 5 courses per hour
  message: {
    success: false,
    error: {
      code: 'COURSE_CREATION_RATE_LIMIT_EXCEEDED',
      message: 'Too many course creation attempts. Please try again later.',
      details: [],
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for admin users
    return req.user && req.user.roles && req.user.roles.some(role => role.name === 'admin');
  }
});

// Quiz attempt rate limiter
const quizAttemptLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: process.env.QUIZ_ATTEMPT_RATE_LIMIT || 10, // 10 quiz attempts per hour
  message: {
    success: false,
    error: {
      code: 'QUIZ_ATTEMPT_RATE_LIMIT_EXCEEDED',
      message: 'Too many quiz attempts. Please try again later.',
      details: [],
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Assignment submission rate limiter
const assignmentSubmissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: process.env.ASSIGNMENT_SUBMISSION_RATE_LIMIT || 20, // 20 submissions per hour
  message: {
    success: false,
    error: {
      code: 'ASSIGNMENT_SUBMISSION_RATE_LIMIT_EXCEEDED',
      message: 'Too many assignment submissions. Please try again later.',
      details: [],
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Create custom rate limiter with Redis store (for production scalability)
// This is a placeholder for when Redis is implemented
const createRedisRateLimiter = (options) => {
  // In production, this would use Redis store
  // For now, return memory store rate limiter
  return rateLimit(options);
};

// Dynamic rate limiter based on user role
const createRoleBasedLimiter = (baseOptions) => {
  return (req, res, next) => {
    let maxRequests = baseOptions.max;

    // Adjust limits based on user role
    if (req.user && req.user.roles) {
      if (req.user.roles.some(role => role.name === 'admin')) {
        maxRequests = baseOptions.adminMax || maxRequests * 10;
      } else if (req.user.roles.some(role => role.name === 'instructor')) {
        maxRequests = baseOptions.instructorMax || maxRequests * 5;
      } else if (req.user.roles.some(role => role.name === 'student')) {
        maxRequests = baseOptions.studentMax || maxRequests;
      }
    }

    const limiter = rateLimit({
      ...baseOptions,
      max: maxRequests
    });

    return limiter(req, res, next);
  };
};

module.exports = {
  authLimiter,
  apiLimiter,
  uploadLimiter,
  passwordResetLimiter,
  emailVerificationLimiter,
  courseCreationLimiter,
  quizAttemptLimiter,
  assignmentSubmissionLimiter,
  createRedisRateLimiter,
  createRoleBasedLimiter
};
