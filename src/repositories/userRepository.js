const db = require('../models');

class UserRepository {
  // Find user by ID
  async findById(id, options = {}) {
    return await db.User.findByPk(id, options);
  }

  // Find user by email
  async findByEmail(email, options = {}) {
    return await db.User.findOne({
      where: { email },
      ...options
    });
  }

  // Find users with pagination and filtering
  async findAll(options = {}) {
    const {
      where = {},
      include = [],
      order = [['createdAt', 'DESC']],
      limit,
      offset
    } = options;

    return await db.User.findAll({
      where,
      include,
      order,
      limit,
      offset
    });
  }

  // Find and count users
  async findAndCountAll(options = {}) {
    const {
      where = {},
      include = [],
      order = [['createdAt', 'DESC']],
      limit,
      offset
    } = options;

    return await db.User.findAndCountAll({
      where,
      include,
      order,
      limit,
      offset
    });
  }

  // Create new user
  async create(userData) {
    return await db.User.create(userData);
  }

  // Update user
  async update(id, updateData) {
    const user = await this.findById(id);
    if (!user) return null;

    await user.update(updateData);
    return user;
  }

  // Delete user (soft delete)
  async delete(id) {
    const user = await this.findById(id);
    if (!user) return null;

    await user.update({ isActive: false });
    return user;
  }

  // Hard delete user
  async hardDelete(id) {
    const user = await this.findById(id);
    if (!user) return null;

    await user.destroy();
    return user;
  }

  // Count users
  async count(options = {}) {
    const { where = {} } = options;
    return await db.User.count({ where });
  }

  // Check if user exists
  async exists(id) {
    const count = await this.count({ where: { id } });
    return count > 0;
  }

  // Find users by role
  async findByRole(roleName, options = {}) {
    const include = [{
      model: db.Role,
      as: 'roles',
      where: { name: roleName },
      attributes: ['id', 'name']
    }];

    return await this.findAll({
      ...options,
      include: [...(options.include || []), ...include]
    });
  }

  // Add role to user
  async addRole(userId, roleId) {
    const user = await this.findById(userId);
    const role = await db.Role.findByPk(roleId);

    if (user && role) {
      await user.addRole(role);
      return true;
    }
    return false;
  }

  // Remove role from user
  async removeRole(userId, roleId) {
    const user = await this.findById(userId);
    const role = await db.Role.findByPk(roleId);

    if (user && role) {
      await user.removeRole(role);
      return true;
    }
    return false;
  }

  // Get user roles
  async getUserRoles(userId) {
    const user = await this.findById(userId, {
      include: [{
        model: db.Role,
        as: 'roles',
        attributes: ['id', 'name', 'description']
      }]
    });

    return user ? user.roles : [];
  }

  // Update last login
  async updateLastLogin(id) {
    return await this.update(id, { lastLogin: new Date() });
  }

  // Find users by multiple criteria
  async findByCriteria(criteria = {}) {
    const where = {};

    if (criteria.email) where.email = criteria.email;
    if (criteria.firstName) where.firstName = { [db.Sequelize.Op.like]: `%${criteria.firstName}%` };
    if (criteria.lastName) where.lastName = { [db.Sequelize.Op.like]: `%${criteria.lastName}%` };
    if (criteria.isActive !== undefined) where.isActive = criteria.isActive;
    if (criteria.isEmailVerified !== undefined) where.isEmailVerified = criteria.isEmailVerified;

    return await this.findAll({ where, ...criteria.options });
  }
}

module.exports = new UserRepository();
