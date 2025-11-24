const crypto = require('crypto');
const jwt = require('jsonwebtoken');

/**
 * Token utility functions for JWT and secure token generation
 */
class TokenUtil {
  /**
   * Generate a secure random token
   * @param {number} length - Token length in bytes (default: 32)
   * @returns {string} Hex-encoded token
   */
  static generateSecureToken(length = 32) {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Generate a URL-safe random token
   * @param {number} length - Token length in bytes (default: 32)
   * @returns {string} Base64url-encoded token
   */
  static generateUrlSafeToken(length = 32) {
    return crypto.randomBytes(length).toString('base64url');
  }

  /**
   * Generate JWT access token
   * @param {Object} payload - Token payload
   * @param {string} expiresIn - Expiration time (default: from env)
   * @returns {string} JWT token
   */
  static generateAccessToken(payload, expiresIn = null) {
    const secret = process.env.JWT_SECRET;
    const expiration = expiresIn || process.env.JWT_EXPIRE || '1h';

    return jwt.sign(payload, secret, { expiresIn: expiration });
  }

  /**
   * Generate JWT refresh token
   * @param {Object} payload - Token payload
   * @param {string} expiresIn - Expiration time (default: from env)
   * @returns {string} JWT refresh token
   */
  static generateRefreshToken(payload, expiresIn = null) {
    const secret = process.env.JWT_REFRESH_SECRET;
    const expiration = expiresIn || process.env.JWT_REFRESH_EXPIRE || '7d';

    return jwt.sign(payload, secret, { expiresIn: expiration });
  }

  /**
   * Verify JWT access token
   * @param {string} token - JWT token to verify
   * @returns {Object} Decoded payload
   */
  static verifyAccessToken(token) {
    const secret = process.env.JWT_SECRET;
    return jwt.verify(token, secret);
  }

  /**
   * Verify JWT refresh token
   * @param {string} token - JWT refresh token to verify
   * @returns {Object} Decoded payload
   */
  static verifyRefreshToken(token) {
    const secret = process.env.JWT_REFRESH_SECRET;
    return jwt.verify(token, secret);
  }

  /**
   * Decode JWT token without verification
   * @param {string} token - JWT token to decode
   * @returns {Object} Decoded payload
   */
  static decodeToken(token) {
    return jwt.decode(token);
  }

  /**
   * Generate email verification token
   * @param {Object} payload - Token payload (usually user ID)
   * @returns {string} Verification token
   */
  static generateEmailVerificationToken(payload) {
    const secret = process.env.JWT_SECRET;
    return jwt.sign(payload, secret, { expiresIn: '24h' });
  }

  /**
   * Generate password reset token
   * @param {Object} payload - Token payload (usually user ID)
   * @returns {string} Reset token
   */
  static generatePasswordResetToken(payload) {
    const secret = process.env.JWT_SECRET;
    return jwt.sign(payload, secret, { expiresIn: '1h' });
  }

  /**
   * Generate 2FA token
   * @param {Object} payload - Token payload
   * @returns {string} 2FA token
   */
  static generateTwoFactorToken(payload) {
    const secret = process.env.JWT_SECRET;
    return jwt.sign(payload, secret, { expiresIn: '5m' });
  }

  /**
   * Generate session token
   * @param {Object} payload - Session payload
   * @returns {string} Session token
   */
  static generateSessionToken(payload) {
    const secret = process.env.JWT_SECRET;
    return jwt.sign(payload, secret, { expiresIn: '24h' });
  }

  /**
   * Extract token from Authorization header
   * @param {string} authHeader - Authorization header value
   * @returns {string|null} Token or null if not found
   */
  static extractTokenFromHeader(authHeader) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    return authHeader.substring(7);
  }

  /**
   * Check if token is expired
   * @param {string} token - JWT token
   * @returns {boolean} True if token is expired
   */
  static isTokenExpired(token) {
    try {
      const decoded = jwt.decode(token);
      if (!decoded || !decoded.exp) {
        return true;
      }
      return Date.now() >= decoded.exp * 1000;
    } catch (error) {
      return true;
    }
  }

  /**
   * Get token expiration time
   * @param {string} token - JWT token
   * @returns {Date|null} Expiration date or null if invalid
   */
  static getTokenExpiration(token) {
    try {
      const decoded = jwt.decode(token);
      if (!decoded || !decoded.exp) {
        return null;
      }
      return new Date(decoded.exp * 1000);
    } catch (error) {
      return null;
    }
  }

  /**
   * Generate API key
   * @param {string} prefix - Key prefix (default: 'ak')
   * @returns {string} API key
   */
  static generateApiKey(prefix = 'ak') {
    const randomPart = crypto.randomBytes(16).toString('hex');
    return `${prefix}_${randomPart}`;
  }

  /**
   * Hash API key for storage
   * @param {string} apiKey - API key to hash
   * @returns {string} Hashed API key
   */
  static hashApiKey(apiKey) {
    return crypto.createHash('sha256').update(apiKey).digest('hex');
  }
}

module.exports = TokenUtil;
