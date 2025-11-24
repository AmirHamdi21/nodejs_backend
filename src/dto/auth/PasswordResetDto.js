/**
 * Data Transfer Object for password reset request
 */
class PasswordResetDto {
  constructor(data) {
    this.email = data.email?.toLowerCase().trim();
  }

  /**
   * Validate the DTO data
   * @returns {Object} Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    if (!this.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) {
      errors.push('Valid email is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Convert to plain object
   * @returns {Object} Plain object representation
   */
  toObject() {
    return {
      email: this.email
    };
  }
}

/**
 * Data Transfer Object for password reset confirmation
 */
class PasswordResetConfirmDto {
  constructor(data) {
    this.token = data.token?.trim();
    this.password = data.password;
    this.confirmPassword = data.confirmPassword;
  }

  /**
   * Validate the DTO data
   * @returns {Object} Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    if (!this.token || this.token.length < 10) {
      errors.push('Valid reset token is required');
    }

    if (!this.password || this.password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(this.password)) {
      errors.push('Password must contain at least one uppercase letter, one lowercase letter, and one number');
    }

    if (this.password !== this.confirmPassword) {
      errors.push('Password confirmation does not match');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Convert to plain object
   * @returns {Object} Plain object representation
   */
  toObject() {
    return {
      token: this.token,
      password: this.password
    };
  }
}

/**
 * Data Transfer Object for password change
 */
class ChangePasswordDto {
  constructor(data) {
    this.currentPassword = data.currentPassword;
    this.newPassword = data.newPassword;
    this.confirmNewPassword = data.confirmNewPassword;
  }

  /**
   * Validate the DTO data
   * @returns {Object} Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    if (!this.currentPassword || this.currentPassword.length < 1) {
      errors.push('Current password is required');
    }

    if (!this.newPassword || this.newPassword.length < 8) {
      errors.push('New password must be at least 8 characters long');
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(this.newPassword)) {
      errors.push('New password must contain at least one uppercase letter, one lowercase letter, and one number');
    }

    if (this.newPassword === this.currentPassword) {
      errors.push('New password must be different from current password');
    }

    if (this.newPassword !== this.confirmNewPassword) {
      errors.push('New password confirmation does not match');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Convert to plain object
   * @returns {Object} Plain object representation
   */
  toObject() {
    return {
      currentPassword: this.currentPassword,
      newPassword: this.newPassword
    };
  }
}

module.exports = {
  PasswordResetDto,
  PasswordResetConfirmDto,
  ChangePasswordDto
};
