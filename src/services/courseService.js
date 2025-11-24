const db = require('../models');
const { AppError, NotFoundError, ValidationError } = require('../exceptions');
const emailService = require('./emailService');

class CourseService {
  // Get all courses with pagination and filtering
  async getCourses(options = {}) {
    const {
      page = 1,
      limit = 10,
      search,
      category,
      instructorId,
      status = 'published'
    } = options;

    const offset = (page - 1) * limit;

    let whereClause = { status };

    if (search) {
      whereClause[db.Sequelize.Op.or] = [
        { title: { [db.Sequelize.Op.like]: `%${search}%` } },
        { description: { [db.Sequelize.Op.like]: `%${search}%` } }
      ];
    }

    if (category) {
      whereClause.category = category;
    }

    if (instructorId) {
      whereClause.instructorId = instructorId;
    }

    const { count, rows } = await db.Course.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: db.User,
          as: 'instructor',
          attributes: ['id', 'firstName', 'lastName', 'email']
        },
        {
          model: db.Enrollment,
          as: 'enrollments',
          attributes: ['id', 'userId', 'status']
        }
      ],
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    return {
      courses: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    };
  }

  // Get course by ID
  async getCourseById(id) {
    const course = await db.Course.findByPk(id, {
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
          required: false
        },
        {
          model: db.Quiz,
          as: 'quizzes',
          where: { isActive: true },
          required: false
        }
      ]
    });

    if (!course) {
      throw new NotFoundError('Course not found');
    }

    return course;
  }

  // Create new course
  async createCourse(courseData, instructorId) {
    const { title, description, category, level, duration, price, maxStudents } = courseData;

    const course = await db.Course.create({
      title,
      description,
      category,
      level,
      duration,
      price,
      maxStudents,
      instructorId,
      status: 'draft'
    });

    return course;
  }

  // Update course
  async updateCourse(id, updateData, userId) {
    const course = await this.getCourseById(id);

    // Check if user is the instructor or admin
    if (course.instructorId !== userId) {
      const user = await db.User.findByPk(userId, {
        include: [{
          model: db.Role,
          as: 'roles',
          where: { name: 'admin' }
        }]
      });

      if (!user || !user.roles.length) {
        throw new ValidationError('Unauthorized to update this course');
      }
    }

    await course.update(updateData);
    return course;
  }

  // Delete course
  async deleteCourse(id, userId) {
    const course = await this.getCourseById(id);

    // Check if user is the instructor or admin
    if (course.instructorId !== userId) {
      const user = await db.User.findByPk(userId, {
        include: [{
          model: db.Role,
          as: 'roles',
          where: { name: 'admin' }
        }]
      });

      if (!user || !user.roles.length) {
        throw new ValidationError('Unauthorized to delete this course');
      }
    }

    await course.destroy();
  }

  // Publish course
  async publishCourse(id, userId) {
    const course = await this.getCourseById(id);

    if (course.instructorId !== userId) {
      throw new ValidationError('Only the instructor can publish this course');
    }

    if (course.status === 'published') {
      throw new ValidationError('Course is already published');
    }

    await course.update({ status: 'published', publishedAt: new Date() });
    return course;
  }

  // Enroll in course
  async enrollInCourse(courseId, userId) {
    const course = await this.getCourseById(courseId);

    if (course.status !== 'published') {
      throw new ValidationError('Course is not available for enrollment');
    }

    // Check if user is already enrolled
    const existingEnrollment = await db.Enrollment.findOne({
      where: { courseId, userId }
    });

    if (existingEnrollment) {
      if (existingEnrollment.status === 'enrolled' || existingEnrollment.status === 'in_progress') {
        throw new ValidationError('Already enrolled in this course');
      }
      // Re-enroll if previously dropped
      await existingEnrollment.update({
        status: 'enrolled',
        enrollmentDate: new Date()
      });
    } else {
      // Check course capacity
      const enrollmentCount = await db.Enrollment.count({
        where: { courseId, status: ['enrolled', 'in_progress'] }
      });

      if (course.maxStudents && enrollmentCount >= course.maxStudents) {
        throw new ValidationError('Course is full');
      }

      await db.Enrollment.create({
        courseId,
        userId,
        status: 'enrolled'
      });
    }

    // Send confirmation email
    const user = await db.User.findByPk(userId);
    await emailService.sendEnrollmentConfirmation(
      user.email,
      course.title,
      `${user.firstName} ${user.lastName}`
    );

    return { message: 'Successfully enrolled in the course' };
  }

  // Get user enrollments
  async getUserEnrollments(userId, options = {}) {
    const { page = 1, limit = 10, status } = options;
    const offset = (page - 1) * limit;

    let whereClause = { userId };

    if (status) {
      whereClause.status = status;
    }

    const { count, rows } = await db.Enrollment.findAndCountAll({
      where: whereClause,
      include: [{
        model: db.Course,
        as: 'course',
        include: [{
          model: db.User,
          as: 'instructor',
          attributes: ['id', 'firstName', 'lastName']
        }]
      }],
      limit,
      offset,
      order: [['enrollmentDate', 'DESC']]
    });

    return {
      enrollments: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    };
  }

  // Update enrollment progress
  async updateProgress(enrollmentId, userId, progress) {
    const enrollment = await db.Enrollment.findOne({
      where: { id: enrollmentId, userId }
    });

    if (!enrollment) {
      throw new NotFoundError('Enrollment not found');
    }

    await enrollment.update({
      progress,
      status: progress >= 100 ? 'completed' : 'in_progress'
    });

    return enrollment;
  }
}

module.exports = new CourseService();
