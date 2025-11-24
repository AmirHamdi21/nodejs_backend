const bcrypt = require('bcryptjs');
const db = require('../models');
const { AppError, NotFoundError, ValidationError } = require('../exceptions');
const passwordUtil = require('../utils/passwordUtil');

class UserService {
  // Get users with pagination and filtering
  async getUsers(options = {}) {
    const { page = 1, limit = 10, search, role } = options;
    const offset = (page - 1) * limit;

    let whereClause = {};
    let includeClause = [];

    if (search) {
      whereClause[db.Sequelize.Op.or] = [
        { firstName: { [db.Sequelize.Op.like]: `%${search}%` } },
        { lastName: { [db.Sequelize.Op.like]: `%${search}%` } },
        { email: { [db.Sequelize.Op.like]: `%${search}%` } }
      ];
    }

    if (role) {
      includeClause.push({
        model: db.Role,
        as: 'roles',
        where: { name: role },
        attributes: ['id', 'name']
      });
    } else {
      includeClause.push({
        model: db.Role,
        as: 'roles',
        attributes: ['id', 'name']
      });
    }

    const { count, rows } = await db.User.findAndCountAll({
      where: whereClause,
      include: includeClause,
      attributes: { exclude: ['password'] },
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    return {
      users: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    };
  }

  // Get user by ID
  async getUserById(id) {
    const user = await db.User.findByPk(id, {
      include: [{
        model: db.Role,
        as: 'roles',
        attributes: ['id', 'name', 'description']
      }],
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }

  // Update user
  async updateUser(id, updateData) {
    const user = await db.User.findByPk(id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Remove sensitive fields from update
    const { password, email, emailVerificationToken, ...safeData } = updateData;

    await user.update(safeData);

    return this.getUserById(id);
  }

  // Delete user
  async deleteUser(id) {
    const user = await db.User.findByPk(id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Soft delete - deactivate user
    await user.update({ isActive: false });

    return { message: 'User deactivated successfully' };
  }

  // Update profile image
  async updateProfileImage(id, filename) {
    const user = await db.User.findByPk(id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    await user.update({ profileImage: filename });

    return this.getUserById(id);
  }

  // Change password
  async changePassword(id, currentPassword, newPassword) {
    const user = await db.User.findByPk(id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await user.checkPassword(currentPassword);
    if (!isCurrentPasswordValid) {
      throw new ValidationError('Current password is incorrect');
    }

    // Validate new password
    passwordUtil.validatePassword(newPassword);

    // Update password
    await user.update({ password: newPassword });

    return { message: 'Password changed successfully' };
  }

  // Get user roles
  async getUserRoles(id) {
    const user = await db.User.findByPk(id, {
      include: [{
        model: db.Role,
        as: 'roles',
        attributes: ['id', 'name', 'description']
      }]
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user.roles;
  }

  // Assign role to user
  async assignRole(userId, roleId) {
    const user = await db.User.findByPk(userId);
    const role = await db.Role.findByPk(roleId);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (!role) {
      throw new NotFoundError('Role not found');
    }

    await user.addRole(role);

    return { message: 'Role assigned successfully' };
  }

  // Remove role from user
  async removeRole(userId, roleId) {
    const user = await db.User.findByPk(userId);
    const role = await db.Role.findByPk(roleId);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (!role) {
      throw new NotFoundError('Role not found');
    }

    await user.removeRole(role);

    return { message: 'Role removed successfully' };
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

  // Get user statistics
  async getUserStats(id) {
    const user = await db.User.findByPk(id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    const [enrollmentStats, courseStats] = await Promise.all([
      // Enrollment statistics
      db.Enrollment.findAll({
        where: { userId: id },
        attributes: [
          [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'totalEnrollments'],
          [db.Sequelize.fn('SUM', db.Sequelize.literal('CASE WHEN status = "completed" THEN 1 ELSE 0 END')), 'completedCourses'],
          [db.Sequelize.fn('SUM', db.Sequelize.literal('CASE WHEN status = "in_progress" THEN 1 ELSE 0 END')), 'inProgressCourses']
        ],
        raw: true
      }),
      // Course statistics (if instructor)
      db.Course.findAll({
        where: { instructorId: id },
        attributes: [
          [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'totalCourses'],
          [db.Sequelize.fn('SUM', db.Sequelize.literal('CASE WHEN status = "published" THEN 1 ELSE 0 END')), 'publishedCourses']
        ],
        raw: true
      })
    ]);

    return {
      enrollments: {
        total: parseInt(enrollmentStats[0].totalEnrollments) || 0,
        completed: parseInt(enrollmentStats[0].completedCourses) || 0,
        inProgress: parseInt(enrollmentStats[0].inProgressCourses) || 0
      },
      courses: {
        total: parseInt(courseStats[0].totalCourses) || 0,
        published: parseInt(courseStats[0].publishedCourses) || 0
      }
    };
  }
}

module.exports = new UserService();
