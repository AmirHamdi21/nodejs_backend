const userService = require('../services/userService');
const responseUtil = require('../utils/responseUtil');
const { validationResult } = require('express-validator');

// Get all users (admin only)
const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, role } = req.query;

    const result = await userService.getUsers({
      page: parseInt(page),
      limit: parseInt(limit),
      search,
      role
    });

    responseUtil.success(res, 'Users retrieved successfully', result);
  } catch (error) {
    next(error);
  }
};

// Get user by ID
const getUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await userService.getUserById(id);

    responseUtil.success(res, 'User retrieved successfully', { user });
  } catch (error) {
    next(error);
  }
};

// Update user profile
const updateUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return responseUtil.error(res, 'Validation failed', errors.array(), 400);
    }

    const { id } = req.params;
    const updateData = req.body;

    // Users can only update their own profile unless they're admin
    if (req.user.id !== parseInt(id) && !req.user.roles.some(role => role.name === 'admin')) {
      return responseUtil.error(res, 'Unauthorized to update this user', [], 403);
    }

    const user = await userService.updateUser(id, updateData);

    responseUtil.success(res, 'User updated successfully', { user });
  } catch (error) {
    next(error);
  }
};

// Delete user (admin only)
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    await userService.deleteUser(id);

    responseUtil.success(res, 'User deleted successfully');
  } catch (error) {
    next(error);
  }
};

// Update user profile image
const updateProfileImage = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.user.id !== parseInt(id)) {
      return responseUtil.error(res, 'Unauthorized to update this user', [], 403);
    }

    if (!req.file) {
      return responseUtil.error(res, 'Profile image is required', [], 400);
    }

    const user = await userService.updateProfileImage(id, req.file.filename);

    responseUtil.success(res, 'Profile image updated successfully', { user });
  } catch (error) {
    next(error);
  }
};

// Change password
const changePassword = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return responseUtil.error(res, 'Validation failed', errors.array(), 400);
    }

    const { currentPassword, newPassword } = req.body;

    await userService.changePassword(req.user.id, currentPassword, newPassword);

    responseUtil.success(res, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

// Get user roles
const getUserRoles = async (req, res, next) => {
  try {
    const { id } = req.params;

    const roles = await userService.getUserRoles(id);

    responseUtil.success(res, 'User roles retrieved successfully', { roles });
  } catch (error) {
    next(error);
  }
};

// Assign role to user (admin only)
const assignRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { roleId } = req.body;

    await userService.assignRole(id, roleId);

    responseUtil.success(res, 'Role assigned successfully');
  } catch (error) {
    next(error);
  }
};

// Remove role from user (admin only)
const removeRole = async (req, res, next) => {
  try {
    const { id, roleId } = req.params;

    await userService.removeRole(id, roleId);

    responseUtil.success(res, 'Role removed successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  updateProfileImage,
  changePassword,
  getUserRoles,
  assignRole,
  removeRole
};
