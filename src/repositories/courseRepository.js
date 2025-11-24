const db = require('../models');

class CourseRepository {
  // Find course by ID
  async findById(id, options = {}) {
    return await db.Course.findByPk(id, options);
  }

  // Find courses with pagination and filtering
  async findAll(options = {}) {
    const {
      where = {},
      include = [],
      order = [['createdAt', 'DESC']],
      limit,
      offset
    } = options;

    return await db.Course.findAll({
      where,
      include,
      order,
      limit,
      offset
    });
  }

  // Find and count courses
  async findAndCountAll(options = {}) {
    const {
      where = {},
      include = [],
      order = [['createdAt', 'DESC']],
      limit,
      offset
    } = options;

    return await db.Course.findAndCountAll({
      where,
      include,
      order,
      limit,
      offset
    });
  }

  // Create new course
  async create(courseData) {
    return await db.Course.create(courseData);
  }

  // Update course
  async update(id, updateData) {
    const course = await this.findById(id);
    if (!course) return null;

    await course.update(updateData);
    return course;
  }

  // Delete course
  async delete(id) {
    const course = await this.findById(id);
    if (!course) return null;

    await course.destroy();
    return course;
  }

  // Count courses
  async count(options = {}) {
    const { where = {} } = options;
    return await db.Course.count({ where });
  }

  // Check if course exists
  async exists(id) {
    const count = await this.count({ where: { id } });
    return count > 0;
  }

  // Find courses by instructor
  async findByInstructor(instructorId, options = {}) {
    return await this.findAll({
      where: { instructorId },
      ...options
    });
  }

  // Find published courses
  async findPublished(options = {}) {
    return await this.findAll({
      where: { status: 'published' },
      ...options
    });
  }

  // Find courses by category
  async findByCategory(category, options = {}) {
    return await this.findAll({
      where: { category },
      ...options
    });
  }

  // Search courses
  async search(query, options = {}) {
    const where = {
      status: 'published',
      [db.Sequelize.Op.or]: [
        { title: { [db.Sequelize.Op.like]: `%${query}%` } },
        { description: { [db.Sequelize.Op.like]: `%${query}%` } },
        { category: { [db.Sequelize.Op.like]: `%${query}%` } }
      ]
    };

    return await this.findAll({
      where,
      ...options
    });
  }

  // Get course with full details
  async getCourseWithDetails(id) {
    return await this.findById(id, {
      include: [
        {
          model: db.User,
          as: 'instructor',
          attributes: ['id', 'firstName', 'lastName', 'email', 'profileImage']
        },
        {
          model: db.Enrollment,
          as: 'enrollments',
          include: [{
            model: db.User,
            as: 'user',
            attributes: ['id', 'firstName', 'lastName']
          }]
        },
        {
          model: db.Assignment,
          as: 'assignments',
          where: { isActive: true },
          required: false,
          include: [{
            model: db.User,
            as: 'submissions',
            attributes: ['id'],
            through: { attributes: ['submittedAt', 'grade'] }
          }]
        },
        {
          model: db.Quiz,
          as: 'quizzes',
          where: { isActive: true },
          required: false
        }
      ]
    });
  }

  // Get course enrollments
  async getCourseEnrollments(courseId, options = {}) {
    const enrollmentRepo = require('./enrollmentRepository');
    return await enrollmentRepo.findByCourse(courseId, options);
  }

  // Get course statistics
  async getCourseStats(courseId) {
    const course = await this.findById(courseId, {
      include: [
        {
          model: db.Enrollment,
          as: 'enrollments',
          attributes: []
        },
        {
          model: db.Assignment,
          as: 'assignments',
          attributes: [],
          where: { isActive: true },
          required: false
        },
        {
          model: db.Quiz,
          as: 'quizzes',
          attributes: [],
          where: { isActive: true },
          required: false
        }
      ],
      attributes: [
        'id',
        [db.Sequelize.fn('COUNT', db.Sequelize.fn('DISTINCT', db.Sequelize.col('enrollments.id'))), 'totalEnrollments'],
        [db.Sequelize.fn('COUNT', db.Sequelize.fn('DISTINCT', db.Sequelize.col('assignments.id'))), 'totalAssignments'],
        [db.Sequelize.fn('COUNT', db.Sequelize.fn('DISTINCT', db.Sequelize.col('quizzes.id'))), 'totalQuizzes'],
        [db.Sequelize.fn('AVG', db.Sequelize.col('enrollments.progress')), 'averageProgress']
      ],
      group: ['Course.id']
    });

    return course ? {
      totalEnrollments: parseInt(course.dataValues.totalEnrollments) || 0,
      totalAssignments: parseInt(course.dataValues.totalAssignments) || 0,
      totalQuizzes: parseInt(course.dataValues.totalQuizzes) || 0,
      averageProgress: parseFloat(course.dataValues.averageProgress) || 0
    } : null;
  }

  // Update course status
  async updateStatus(id, status) {
    return await this.update(id, { status });
  }

  // Publish course
  async publishCourse(id) {
    return await this.update(id, {
      status: 'published',
      publishedAt: new Date()
    });
  }

  // Archive course
  async archiveCourse(id) {
    return await this.update(id, { status: 'archived' });
  }

  // Find courses by multiple criteria
  async findByCriteria(criteria = {}) {
    const where = {};

    if (criteria.title) where.title = { [db.Sequelize.Op.like]: `%${criteria.title}%` };
    if (criteria.description) where.description = { [db.Sequelize.Op.like]: `%${criteria.description}%` };
    if (criteria.category) where.category = criteria.category;
    if (criteria.level) where.level = criteria.level;
    if (criteria.status) where.status = criteria.status;
    if (criteria.instructorId) where.instructorId = criteria.instructorId;
    if (criteria.minPrice !== undefined) where.price = { [db.Sequelize.Op.gte]: criteria.minPrice };
    if (criteria.maxPrice !== undefined) where.price = { ...where.price, [db.Sequelize.Op.lte]: criteria.maxPrice };

    return await this.findAll({ where, ...criteria.options });
  }
}

module.exports = new CourseRepository();
