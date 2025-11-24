class LoginDto {
  constructor(data) {
    this.email = data.email?.toLowerCase().trim();
    this.password = data.password;
    this.rememberMe = data.rememberMe || false;
    this.userAgent = data.userAgent;
    this.ipAddress = data.ipAddress;
  }

  /**
   * Validate the DTO data
   * @returns {Object} Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!this.email || !emailRegex.test(this.email)) {
      errors.push('Please provide a valid email address');
    }

    // Password validation
    if (!this.password || typeof this.password !== 'string') {
      errors.push('Password is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Convert to plain object for authentication
   * @returns {Object} Plain object representation
   */
  toObject() {
    return {
      email: this.email,
      password: this.password,
      rememberMe: this.rememberMe,
      userAgent: this.userAgent,
      ipAddress: this.ipAddress
    };
  }

  /**
   * Sanitize sensitive data for logging
   * @returns {Object} Sanitized object
   */
  toSanitizedObject() {
    const obj = this.toObject();
    delete obj.password;
    return obj;
  }

  /**
   * Check if remember me is enabled
   * @returns {boolean} Remember me status
   */
  shouldRemember() {
    return Boolean(this.rememberMe);
  }

  /**
   * Get login attempt metadata
   * @returns {Object} Metadata object
   */
  getMetadata() {
    return {
      userAgent: this.userAgent,
      ipAddress: this.ipAddress,
      timestamp: new Date().toISOString(),
      rememberMe: this.rememberMe
    };
  }
}

module.exports = LoginDto;
