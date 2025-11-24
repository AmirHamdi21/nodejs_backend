const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const db = require('../models');
const { AuthenticationError } = require('../exceptions');

class JwtService {
  // Generate access token
  generateAccessToken(user) {
    const payload = {
      id: user.id,
      email: user.email,
      roles: user.roles ? user.roles.map(role => role.name) : []
    };

    return jwt.sign(payload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn
    });
  }

  // Generate refresh token
  generateRefreshToken(user) {
    const payload = {
      id: user.id,
      email: user.email
    };

    return jwt.sign(payload, jwtConfig.refreshSecret, {
      expiresIn: jwtConfig.refreshExpiresIn
    });
  }

  // Verify access token
  verifyAccessToken(token) {
    try {
      return jwt.verify(token, jwtConfig.secret);
    } catch (error) {
      throw new AuthenticationError('Invalid or expired access token');
    }
  }

  // Verify refresh token
  verifyRefreshToken(token) {
    try {
      return jwt.verify(token, jwtConfig.refreshSecret);
    } catch (error) {
      throw new AuthenticationError('Invalid or expired refresh token');
    }
  }

  // Refresh access token
  async refreshAccessToken(refreshToken) {
    const decoded = this.verifyRefreshToken(refreshToken);

    // Check if session exists and is active
    const session = await db.Session.findOne({
      where: {
        refreshToken,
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
      throw new AuthenticationError('Invalid or expired refresh token');
    }

    // Generate new access token
    const newAccessToken = this.generateAccessToken(session.user);

    // Update session with new token
    await session.update({ token: newAccessToken });

    return {
      accessToken: newAccessToken,
      refreshToken
    };
  }

  // Extract token from Authorization header
  extractTokenFromHeader(authHeader) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    return authHeader.substring(7);
  }

  // Decode token without verification (for debugging)
  decodeToken(token) {
    try {
      return jwt.decode(token);
    } catch (error) {
      return null;
    }
  }
}

module.exports = new JwtService();
