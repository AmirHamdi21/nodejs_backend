
/**
 * Status constants and enums for the LMS system
 */

// User account statuses
const USER_STATUSES = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
  PENDING: 'pending',
  DELETED: 'deleted'
};

// Email verification statuses
const EMAIL_VERIFICATION_STATUSES = {
  VERIFIED: 'verified',
  UNVERIFIED: 'unverified',
  PENDING: 'pending'
};

// Course statuses
const COURSE_STATUSES = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
  CANCELLED: 'cancelled'
};

// Course difficulty levels
const COURSE_LEVELS = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced'
};

// Enrollment statuses
const ENROLLMENT_STATUSES = {
  ENROLLED: 'enrolled',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  DROPPED: 'dropped',
  EXPIRED: 'expired'
};

// Assignment statuses
const ASSIGNMENT_STATUSES = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  CLOSED: 'closed',
  GRADED: 'graded'
};

// Assignment submission statuses
const SUBMISSION_STATUSES = {
  PENDING: 'pending',
  SUBMITTED: 'submitted',
  LATE: 'late',
  GRADED: 'graded',
  RETURNED: 'returned'
};

// Quiz statuses
const QUIZ_STATUSES = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived'
};

// Quiz attempt statuses
const QUIZ_ATTEMPT_STATUSES = {
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  TIMED_OUT: 'timed_out',
  ABANDONED: 'abandoned'
};

// Payment statuses
const PAYMENT_STATUSES = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled'
};

// Notification statuses
const NOTIFICATION_STATUSES = {
  UNREAD: 'unread',
  READ: 'read',
  ARCHIVED: 'archived'
};

// Message statuses
const MESSAGE_STATUSES = {
  SENT: 'sent',
  DELIVERED: 'delivered',
  READ: 'read',
  FAILED: 'failed'
};

// File upload statuses
const FILE_STATUSES = {
  UPLOADING: 'uploading',
  UPLOADED: 'uploaded',
  PROCESSING: 'processing',
  PROCESSED: 'processed',
  FAILED: 'failed'
};

// Session statuses
const SESSION_STATUSES = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  EXPIRED: 'expired',
  REVOKED: 'revoked'
};

// Two-factor authentication statuses
const TWO_FA_STATUSES = {
  ENABLED: 'enabled',
  DISABLED: 'disabled',
  PENDING_SETUP: 'pending_setup'
};

// Certificate statuses
const CERTIFICATE_STATUSES = {
  PENDING: 'pending',
  GENERATED: 'generated',
  ISSUED: 'issued',
  REVOKED: 'revoked'
};

// Grade statuses
const GRADE_STATUSES = {
  PENDING: 'pending',
  SUBMITTED: 'submitted',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  PUBLISHED: 'published'
};

// Discussion forum statuses
const DISCUSSION_STATUSES = {
  OPEN: 'open',
  CLOSED: 'closed',
  ARCHIVED: 'archived'
};

// Announcement statuses
const ANNOUNCEMENT_STATUSES = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived'
};

// System maintenance statuses
const MAINTENANCE_STATUSES = {
  SCHEDULED: 'scheduled',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

// API request statuses
const API_REQUEST_STATUSES = {
  SUCCESS: 'success',
  ERROR: 'error',
  TIMEOUT: 'timeout',
  RATE_LIMITED: 'rate_limited'
};

// Backup statuses
const BACKUP_STATUSES = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  FAILED: 'failed'
};

// Export/import statuses
const EXPORT_STATUSES = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed'
};

// Helper functions for status validation
const isValidUserStatus = (status) => {
  return Object.values(USER_STATUSES).includes(status);
};

const isValidCourseStatus = (status) => {
  return Object.values(COURSE_STATUSES).includes(status);
};

const isValidEnrollmentStatus = (status) => {
  return Object.values(ENROLLMENT_STATUSES).includes(status);
};

const isValidAssignmentStatus = (status) => {
  return Object.values(ASSIGNMENT_STATUSES).includes(status);
};

const isValidSubmissionStatus = (status) => {
  return Object.values(SUBMISSION_STATUSES).includes(status);
};

const isValidQuizStatus = (status) => {
  return Object.values(QUIZ_STATUSES).includes(status);
};

const isValidPaymentStatus = (status) => {
  return Object.values(PAYMENT_STATUSES).includes(status);
};

const getStatusColor = (statusType, status) => {
  const colorMap = {
    user: {
      [USER_STATUSES.ACTIVE]: 'green',
      [USER_STATUSES.INACTIVE]: 'gray',
      [USER_STATUSES.SUSPENDED]: 'red',
      [USER_STATUSES.PENDING]: 'yellow',
      [USER_STATUSES.DELETED]: 'black'
    },
    course: {
      [COURSE_STATUSES.DRAFT]: 'gray',
      [COURSE_STATUSES.PUBLISHED]: 'green',
      [COURSE_STATUSES.ARCHIVED]: 'blue',
      [COURSE_STATUSES.CANCELLED]: 'red'
    },
    enrollment: {
      [ENROLLMENT_STATUSES.ENROLLED]: 'blue',
      [ENROLLMENT_STATUSES.IN_PROGRESS]: 'yellow',
      [ENROLLMENT_STATUSES.COMPLETED]: 'green',
      [ENROLLMENT_STATUSES.DROPPED]: 'red',
      [ENROLLMENT_STATUSES.EXPIRED]: 'gray'
    },
    assignment: {
      [ASSIGNMENT_STATUSES.DRAFT]: 'gray',
      [ASSIGNMENT_STATUSES.PUBLISHED]: 'green',
      [ASSIGNMENT_STATUSES.CLOSED]: 'blue',
      [ASSIGNMENT_STATUSES.GRADED]: 'purple'
    },
    submission: {
      [SUBMISSION_STATUSES.PENDING]: 'yellow',
      [SUBMISSION_STATUSES.SUBMITTED]: 'blue',
      [SUBMISSION_STATUSES.LATE]: 'orange',
      [SUBMISSION_STATUSES.GRADED]: 'green',
      [SUBMISSION_STATUSES.RETURNED]: 'red'
    },
    payment: {
      [PAYMENT_STATUSES.PENDING]: 'yellow',
      [PAYMENT_STATUSES.COMPLETED]: 'green',
      [PAYMENT_STATUSES.FAILED]: 'red',
      [PAYMENT_STATUSES.REFUNDED]: 'blue',
      [PAYMENT_STATUSES.CANCELLED]: 'gray'
    }
  };

  return colorMap[statusType]?.[status] || 'gray';
};

const getStatusLabel = (statusType, status) => {
  const labelMap = {
    user: {
      [USER_STATUSES.ACTIVE]: 'Active',
      [USER_STATUSES.INACTIVE]: 'Inactive',
      [USER_STATUSES.SUSPENDED]: 'Suspended',
      [USER_STATUSES.PENDING]: 'Pending',
      [USER_STATUSES.DELETED]: 'Deleted'
    },
    course: {
      [COURSE_STATUSES.DRAFT]: 'Draft',
      [COURSE_STATUSES.PUBLISHED]: 'Published',
      [COURSE_STATUSES.ARCHIVED]: 'Archived',
      [COURSE_STATUSES.CANCELLED]: 'Cancelled'
    },
    enrollment: {
      [ENROLLMENT_STATUSES.ENROLLED]: 'Enrolled',
      [ENROLLMENT_STATUSES.IN_PROGRESS]: 'In Progress',
      [ENROLLMENT_STATUSES.COMPLETED]: 'Completed',
      [ENROLLMENT_STATUSES.DROPPED]: 'Dropped',
      [ENROLLMENT_STATUSES.EXPIRED]: 'Expired'
    },
    assignment: {
      [ASSIGNMENT_STATUSES.DRAFT]: 'Draft',
      [ASSIGNMENT_STATUSES.PUBLISHED]: 'Published',
      [ASSIGNMENT_STATUSES.CLOSED]: 'Closed',
      [ASSIGNMENT_STATUSES.GRADED]: 'Graded'
    },
    submission: {
      [SUBMISSION_STATUSES.PENDING]: 'Pending',
      [SUBMISSION_STATUSES.SUBMITTED]: 'Submitted',
      [SUBMISSION_STATUSES.LATE]: 'Late',
      [SUBMISSION_STATUSES.GRADED]: 'Graded',
      [SUBMISSION_STATUSES.RETURNED]: 'Returned'
    },
    payment: {
      [PAYMENT_STATUSES.PENDING]: 'Pending',
      [PAYMENT_STATUSES.COMPLETED]: 'Completed',
      [PAYMENT_STATUSES.FAILED]: 'Failed',
      [PAYMENT_STATUSES.REFUNDED]: 'Refunded',
      [PAYMENT_STATUSES.CANCELLED]: 'Cancelled'
    }
  };

  return labelMap[statusType]?.[status] || status;
};

module.exports = {
  USER_STATUSES,
  EMAIL_VERIFICATION_STATUSES,
  COURSE_STATUSES,
  COURSE_LEVELS,
  ENROLLMENT_STATUSES,
  ASSIGNMENT_STATUSES,
  SUBMISSION_STATUSES,
  QUIZ_STATUSES,
  QUIZ_ATTEMPT_STATUSES,
  PAYMENT_STATUSES,
  NOTIFICATION_STATUSES,
  MESSAGE_STATUSES,
  FILE_STATUSES,
  SESSION_STATUSES,
  TWO_FA_STATUSES,
  CERTIFICATE_STATUSES,
  GRADE_STATUSES,
  DISCUSSION_STATUSES,
  ANNOUNCEMENT_STATUSES,
  MAINTENANCE_STATUSES,
  API_REQUEST_STATUSES,
  BACKUP_STATUSES,
  EXPORT_STATUSES,
  isValidUserStatus,
  isValidCourseStatus,
  isValidEnrollmentStatus,
  isValidAssignmentStatus,
  isValidSubmissionStatus,
  isValidQuizStatus,
  isValidPaymentStatus,
  getStatusColor,
  getStatusLabel
};
