/**
 * Data Transfer Object for user registration
 */
class RegisterDto {
  constructor(data) {
    this.firstName = data.firstName?.trim();
    this.lastName = data.lastName?.trim();
    this.email = data.email?.toLowerCase().trim();
    this.password = data.password;
    this.confirmPassword = data.confirmPassword;
    this.role = data.role || 'student'; // Default role
    this.phone = data.phone?.trim();
    this.dateOfBirth = data.dateOfBirth;
    this.bio = data.bio?.trim();
  }

  /**
   * Validate the DTO data
   * @returns {Object} Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    // Required fields
    if (!this.firstName || this.firstName.length < 2 || this.firstName.length > 50) {
      errors.push('First name must be between 2 and 50 characters');
    }

    if (!this.lastName || this.lastName.length < 2 || this.lastName.length > 50) {
      errors.push('Last name must be between 2 and 50 characters');
    }

    if (!this.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) {
      errors.push('Valid email is required');
    }

    if (!this.password || this.password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(this.password)) {
      errors.push('Password must contain at least one uppercase letter, one lowercase letter, and one number');
    }

    if (this.password !== this.confirmPassword) {
      errors.push('Password confirmation does not match');
    }

    // Optional fields validation
    if (this.phone && !/^[\+]?[1-9][\d]{0,15}$/.test(this.phone.replace(/[\s\-\(\)]/g, ''))) {
      errors.push('Invalid phone number format');
    }

    if (this.dateOfBirth) {
      const birthDate = new Date(this.dateOfBirth);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 13) {
        errors.push('You must be at least 13 years old');
      }
    }

    if (this.bio && this.bio.length > 500) {
      errors.push('Bio must not exceed 500 characters');
    }

    if (this.role && !['admin', 'instructor', 'student'].includes(this.role)) {
      errors.push('Invalid role specified');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Convert to plain object for database operations
   * @returns {Object} Plain object representation
   */
  toObject() {
    return {
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      password: this.password,
      role: this.role,
      phone: this.phone,
      dateOfBirth: this.dateOfBirth,
      bio: this.bio
    };
  }
}

module.exports = RegisterDto;
