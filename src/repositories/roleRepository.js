const { Role, Permission } = require('../models');

class RoleRepository {
  /**
   * Find role by ID
   * @param {number} id - Role ID
   * @returns {Promise<Role|null>}
   */
  async findById(id) {
    return await Role.findByPk(id, {
      include: [
        {
          model: Permission,
          as: 'permissions',
          through: { attributes: [] }
        }
      ]
    });
  }

  /**
   * Find role by name
   * @param {string} name - Role name
   * @returns {Promise<Role|null>}
   */
  async findByName(name) {
    return await Role.findOne({
      where: { name },
      include: [
        {
          model: Permission,
          as: 'permissions',
          through: { attributes: [] }
        }
      ]
    });
  }

  /**
   * Get all roles
   * @param {Object} options - Query options
   * @returns {Promise<Array<Role>>}
   */
  async findAll(options = {}) {
    const { limit, offset, includePermissions = true } = options;

    const include = includePermissions ? [
      {
        model: Permission,
        as: 'permissions',
        through: { attributes: [] }
      }
    ] : [];

    return await Role.findAll({
      limit,
      offset,
      include,
      order: [['createdAt', 'DESC']]
    });
  }

  /**
   * Create new role
   * @param {Object} roleData - Role data
   * @returns {Promise<Role>}
   */
  async create(roleData) {
    return await Role.create(roleData);
  }

  /**
   * Update role
   * @param {number} id - Role ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Role|null>}
   */
  async update(id, updateData) {
    const [affectedRows] = await Role.update(updateData, {
      where: { id }
    });

    if (affectedRows > 0) {
      return await this.findById(id);
    }

    return null;
  }

  /**
   * Delete role
   * @param {number} id - Role ID
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const deletedRows = await Role.destroy({
      where: { id }
    });

    return deletedRows > 0;
  }

  /**
   * Add permissions to role
   * @param {number} roleId - Role ID
   * @param {Array<number>} permissionIds - Permission IDs
   * @returns {Promise<void>}
   */
  async addPermissions(roleId, permissionIds) {
    const role = await Role.findByPk(roleId);
    if (!role) {
      throw new Error('Role not found');
    }

    const permissions = await Permission.findAll({
      where: { id: permissionIds }
    });

    await role.setPermissions(permissions);
  }

  /**
   * Remove permissions from role
   * @param {number} roleId - Role ID
   * @param {Array<number>} permissionIds - Permission IDs
   * @returns {Promise<void>}
   */
  async removePermissions(roleId, permissionIds) {
    const role = await Role.findByPk(roleId);
    if (!role) {
      throw new Error('Role not found');
    }

    await role.removePermissions(permissionIds);
  }

  /**
   * Get role permissions
   * @param {number} roleId - Role ID
   * @returns {Promise<Array<Permission>>}
   */
  async getPermissions(roleId) {
    const role = await Role.findByPk(roleId, {
      include: [
        {
          model: Permission,
          as: 'permissions',
          through: { attributes: [] }
        }
      ]
    });

    return role ? role.permissions : [];
  }

  /**
   * Check if role has permission
   * @param {number} roleId - Role ID
   * @param {string} permissionName - Permission name
   * @returns {Promise<boolean>}
   */
  async hasPermission(roleId, permissionName) {
    const permissions = await this.getPermissions(roleId);
    return permissions.some(permission => permission.name === permissionName);
  }

  /**
   * Get system roles (non-deletable roles)
   * @returns {Promise<Array<Role>>}
   */
  async getSystemRoles() {
    return await Role.findAll({
      where: { isSystemRole: true }
    });
  }

  /**
   * Count total roles
   * @returns {Promise<number>}
   */
  async count() {
    return await Role.count();
  }
}

module.exports = new RoleRepository();
