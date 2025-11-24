const db = require('../models');

class EnrollmentRepository {
  // Find enrollment by ID
  async findById(id, options = {}) {
    return await db.Enrollment.findByPk(id, options);
  }

  // Find enrollment by user and course
  async findByUserAndCourse(userId, courseId, options = {}) {
    return await db.Enrollment.findOne({
      where: { userId, courseId },
      ...options
    });
  }

  // Find enrollments by user
  async findByUser(userId, options = {}) {
    return await db.Enrollment.findAll({
      where: { userId },
      ...options
    });
  }

  // Find enrollments by course
  async findByCourse(courseId, options = {}) {
    return await db.Enrollment.findAll({
      where: { courseId },
      ...options
    });
  }

  // Find all enrollments
  async findAll(options = {}) {
    const {
      where = {},
      include = [],
      order = [['enrollmentDate', 'DESC']],
      limit,
      offset
    } = options;

    return await db.Enrollment.findAll({
      where,
      include,
      order,
      limit,
      offset
    });
  }

  // Find and count enrollments
  async findAndCountAll(options = {}) {
    const {
      where = {},
      include = [],
      order = [['enrollmentDate', 'DESC']],
      limit,
      offset
    } = options;

    return await db.Enrollment.findAndCountAll({
      where,
      include,
      order,
      limit,
      offset
    });
  }

  // Create new enrollment
  async create(enrollmentData) {
    return await db.Enrollment.create(enrollmentData);
  }

  // Update enrollment
  async update(id, updateData) {
    const enrollment = await this.findById(id);
    if (!enrollment) return null;

    await enrollment.update(updateData);
    return enrollment;
  }

  // Delete enrollment
  async delete(id) {
    const enrollment = await this.findById(id);
    if (!enrollment) return null;

    await enrollment.destroy();
    return enrollment;
  }

  // Count enrollments
  async count(options = {}) {
    const { where = {} } = options;
    return await db.Enrollment.count({ where });
  }

  // Check if enrollment exists
  async exists(id) {
    const count = await this.count({ where: { id } });
    return count > 0;
  }

  // Check if user is enrolled in course
  async isUserEnrolled(userId, courseId) {
    const count = await this.count({
      where: { userId, courseId, status: ['enrolled', 'in_progress'] }
    });
    return count > 0;
  }

  // Get enrollment with details
  async getEnrollmentWithDetails(id) {
    return await this.findById(id, {
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email']
        },
        {
          model: db.Course,
          as: 'course',
          include: [{
            model: db.User,
            as: 'instructor',
            attributes: ['id', 'firstName', 'lastName']
          }]
        }
      ]
    });
  }

  // Get user enrollments with course details
  async getUserEnrollmentsWithCourses(userId, options = {}) {
    return await this.findByUser(userId, {
      include: [{
        model: db.Course,
        as: 'course',
        include: [{
          model: db.User,
          as: 'instructor',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }]
      }],
      ...options
    });
  }

  // Get course enrollments with user details
  async getCourseEnrollmentsWithUsers(courseId, options = {}) {
    return await this.findByCourse(courseId, {
      include: [{
        model: db.User,
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'email', 'profileImage']
      }],
      ...options
    });
  }

  // Update enrollment progress
  async updateProgress(id, progress) {
    const status = progress >= 100 ? 'completed' : 'in_progress';
    const completionDate = progress >= 100 ? new Date() : null;

    return await this.update(id, { progress, status, completionDate });
  }

  // Complete enrollment
  async completeEnrollment(id) {
    return await this.update(id, {
      status: 'completed',
      progress: 100,
      completionDate: new Date()
    });
  }

  // Drop enrollment
  async dropEnrollment(id) {
    return await this.update(id, { status: 'dropped' });
  }

  // Get enrollment statistics for course
  async getCourseEnrollmentStats(courseId) {
    const [stats] = await db.Enrollment.findAll({
      where: { courseId },
      attributes: [
        [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'totalEnrollments'],
        [db.Sequelize.fn('COUNT', db.Sequelize.literal('CASE WHEN status = "completed" THEN 1 END')), 'completedEnrollments'],
        [db.Sequelize.fn('COUNT', db.Sequelize.literal('CASE WHEN status = "in_progress" THEN 1 END')), 'inProgressEnrollments'],
        [db.Sequelize.fn('COUNT', db.Sequelize.literal('CASE WHEN status = "enrolled" THEN 1 END')), 'newEnrollments'],
        [db.Sequelize.fn('AVG', db.Sequelize.col('progress')), 'averageProgress']
      ],
      raw: true
    });

    return {
      totalEnrollments: parseInt(stats.totalEnrollments) || 0,
      completedEnrollments: parseInt(stats.completedEnrollments) || 0,
      inProgressEnrollments: parseInt(stats.inProgressEnrollments) || 0,
      newEnrollments: parseInt(stats.newEnrollments) || 0,
      averageProgress: parseFloat(stats.averageProgress) || 0
    };
  }

  // Get user enrollment statistics
  async getUserEnrollmentStats(userId) {
    const [stats] = await db.Enrollment.findAll({
      where: { userId },
      attributes: [
        [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'totalEnrollments'],
        [db.Sequelize.fn('COUNT', db.Sequelize.literal('CASE WHEN status = "completed" THEN 1 END')), 'completedCourses'],
        [db.Sequelize.fn('COUNT', db.Sequelize.literal('CASE WHEN status = "in_progress" THEN 1 END')), 'inProgressCourses'],
        [db.Sequelize.fn('AVG', db.Sequelize.col('progress')), 'averageProgress']
      ],
      raw: true
    });

    return {
      totalEnrollments: parseInt(stats.totalEnrollments) || 0,
      completedCourses: parseInt(stats.completedCourses) || 0,
      inProgressCourses: parseInt(stats.inProgressCourses) || 0,
      averageProgress: parseFloat(stats.averageProgress) || 0
    };
  }

  // Find enrollments by criteria
  async findByCriteria(criteria = {}) {
    const where = {};

    if (criteria.userId) where.userId = criteria.userId;
    if (criteria.courseId) where.courseId = criteria.courseId;
    if (criteria.status) where.status = criteria.status;
    if (criteria.minProgress !== undefined) where.progress = { [db.Sequelize.Op.gte]: criteria.minProgress };
    if (criteria.maxProgress !== undefined) where.progress = { ...where.progress, [db.Sequelize.Op.lte]: criteria.maxProgress };

    return await this.findAll({ where, ...criteria.options });
  }
}

module.exports = new EnrollmentRepository();
