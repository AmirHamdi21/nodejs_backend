const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const db = require('../models');
const jwtService = require('./jwtService');
const emailService = require('./emailService');
const { AppError, ValidationError, AuthenticationError } = require('../exceptions');
const { sequelize } = require('../config/database');

class AuthService {
  // Register new user
  async register(userData) {
    const transaction = await sequelize.transaction();

    try {
      const { firstName, lastName, email, password, phone } = userData;

      // Check if user already exists
      const existingUser = await db.User.findOne({ where: { email } });
      if (existingUser) {
        throw new ValidationError('User with this email already exists');
      }

      // Generate email verification token
      const emailVerificationToken = crypto.randomBytes(32).toString('hex');

      // Create user
      const user = await db.User.create({
        firstName,
        lastName,
        email,
        password,
        phone,
        emailVerificationToken,
        emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      }, { transaction });

      // Assign default role (student)
      const defaultRole = await db.Role.findOne({ where: { name: 'student' } }, { transaction });
      if (defaultRole) {
        await user.addRole(defaultRole, { transaction });
      }

      // Send verification email
      await emailService.sendVerificationEmail(user.email, emailVerificationToken);

      await transaction.commit();

      return user;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Login user
  async login(email, password) {
    const user = await db.User.findOne({
      where: { email },
      include: [{
        model: db.Role,
        as: 'roles',
        attributes: ['id', 'name']
      }]
    });

    if (!user) {
      throw new AuthenticationError('Invalid email or password');
    }

    if (!user.isActive) {
      throw new AuthenticationError('Account is deactivated');
    }

    if (!user.isEmailVerified) {
      throw new AuthenticationError('Please verify your email before logging in');
    }

    const isPasswordValid = await user.checkPassword(password);
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Generate tokens
    const accessToken = jwtService.generateAccessToken(user);
    const refreshToken = jwtService.generateRefreshToken(user);

    // Create session
    const session = await db.Session.create({
      userId: user.id,
      token: accessToken,
      refreshToken,
      ipAddress: null, // Will be set by middleware
      userAgent: null, // Will be set by middleware
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    });

    return {
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        roles: user.roles
      },
      accessToken,
      refreshToken,
      sessionId: session.id
    };
  }

  // Logout user
  async logout(token) {
    await db.Session.update(
      { isActive: false },
      { where: { token } }
    );
  }

  // Verify email
  async verifyEmail(token) {
    const user = await db.User.findOne({
      where: {
        emailVerificationToken: token,
        emailVerificationExpires: { [db.Sequelize.Op.gt]: new Date() }
      }
    });

    if (!user) {
      throw new ValidationError('Invalid or expired verification token');
    }

    await user.update({
      isEmailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpires: null
    });

    return user;
  }

  // Forgot password
  async forgotPassword(email) {
    const user = await db.User.findOne({ where: { email } });

    if (!user) {
      // Don't reveal if email exists or not
      return;
    }

    const resetToken = crypto.randomBytes(32).toString('hex');

    await db.PasswordReset.create({
      userId: user.id,
      token: resetToken,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000) // 1 hour
    });

    await emailService.sendPasswordResetEmail(user.email, resetToken);
  }

  // Reset password
  async resetPassword(token, newPassword) {
    const resetRecord = await db.PasswordReset.findOne({
      where: {
        token,
        isUsed: false,
        expiresAt: { [db.Sequelize.Op.gt]: new Date() }
      },
      include: [{ model: db.User, as: 'user' }]
    });

    if (!resetRecord) {
      throw new ValidationError('Invalid or expired reset token');
    }

    const transaction = await sequelize.transaction();

    try {
      // Update password
      await resetRecord.user.update({ password: newPassword }, { transaction });

      // Mark token as used
      await resetRecord.update({ isUsed: true }, { transaction });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Validate session
  async validateSession(token) {
    const session = await db.Session.findOne({
      where: {
        token,
        isActive: true,
        expiresAt: { [db.Sequelize.Op.gt]: new Date() }
      },
      include: [{
        model: db.User,
        as: 'user',
        include: [{
          model: db.Role,
          as: 'roles',
          attributes: ['id', 'name']
        }]
      }]
    });

    if (!session) {
      throw new AuthenticationError('Invalid or expired session');
    }

    return session.user;
  }
}

module.exports = new AuthService();
