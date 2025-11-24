class UserProfileDto {
  constructor(user, includeSensitive = false) {
    this.id = user.id;
    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.email = user.email;
    this.phone = user.phone;
    this.role = user.role || user.Roles?.[0]?.name || 'student';
    this.status = user.status;
    this.emailVerified = user.emailVerified;
    this.avatar = user.avatar;
    this.bio = user.bio;
    this.createdAt = user.createdAt;
    this.updatedAt = user.updatedAt;

    // Include sensitive data only when explicitly requested
    if (includeSensitive) {
      this.lastLoginAt = user.lastLoginAt;
      this.loginCount = user.loginCount;
      this.failedLoginAttempts = user.failedLoginAttempts;
      this.lockedUntil = user.lockedUntil;
      this.twoFactorEnabled = user.twoFactorEnabled;
      this.twoFactorMethod = user.twoFactorMethod;
    }

    // Include roles and permissions if available
    if (user.Roles) {
      this.roles = user.Roles.map(role => ({
        id: role.id,
        name: role.name,
        description: role.description
      }));

      // Flatten permissions from all roles
      this.permissions = [];
      user.Roles.forEach(role => {
        if (role.Permissions) {
          role.Permissions.forEach(permission => {
            if (!this.permissions.find(p => p.id === permission.id)) {
              this.permissions.push({
                id: permission.id,
                name: permission.name,
                description: permission.description
              });
            }
          });
        }
      });
    }

    // Include session info if available
    if (user.Sessions) {
      this.activeSessions = user.Sessions.filter(session => session.isActive).length;
      this.lastSession = user.Sessions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
    }
  }

  /**
   * Get full name
   * @returns {string} Full name
   */
  getFullName() {
    return `${this.firstName} ${this.lastName}`;
  }

  /**
   * Get initials
   * @returns {string} User initials
   */
  getInitials() {
    return `${this.firstName.charAt(0)}${this.lastName.charAt(0)}`.toUpperCase();
  }

  /**
   * Check if user has a specific role
   * @param {string} roleName - Role name to check
   * @returns {boolean} True if user has the role
   */
  hasRole(roleName) {
    return this.roles?.some(role => role.name === roleName) || false;
  }

  /**
   * Check if user has a specific permission
   * @param {string} permissionName - Permission name to check
   * @returns {boolean} True if user has the permission
   */
  hasPermission(permissionName) {
    return this.permissions?.some(permission => permission.name === permissionName) || false;
  }

  /**
   * Check if user is admin
   * @returns {boolean} True if user is admin
   */
  isAdmin() {
    return this.hasRole('admin');
  }

  /**
   * Check if user is instructor
   * @returns {boolean} True if user is instructor
   */
  isInstructor() {
    return this.hasRole('instructor');
  }

  /**
   * Check if user is student
   * @returns {boolean} True if user is student
   */
  isStudent() {
    return this.hasRole('student');
  }

  /**
   * Check if account is active
   * @returns {boolean} True if account is active
   */
  isActive() {
    return this.status === 'active';
  }

  /**
   * Check if account is locked
   * @returns {boolean} True if account is locked
   */
  isLocked() {
    return this.status === 'locked' || (this.lockedUntil && new Date() < new Date(this.lockedUntil));
  }

  /**
   * Check if two-factor authentication is enabled
   * @returns {boolean} True if 2FA is enabled
   */
  hasTwoFactorEnabled() {
    return Boolean(this.twoFactorEnabled);
  }

  /**
   * Convert to plain object for API response
   * @param {boolean} includeSensitive - Include sensitive data
   * @returns {Object} Plain object representation
   */
  toObject(includeSensitive = false) {
    const obj = {
      id: this.id,
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      phone: this.phone,
      role: this.role,
      status: this.status,
      emailVerified: this.emailVerified,
      avatar: this.avatar,
      bio: this.bio,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      fullName: this.getFullName(),
      initials: this.getInitials()
    };

    // Include roles and permissions
    if (this.roles) {
      obj.roles = this.roles;
    }
    if (this.permissions) {
      obj.permissions = this.permissions;
    }

    // Include session info
    if (this.activeSessions !== undefined) {
      obj.activeSessions = this.activeSessions;
    }
    if (this.lastSession) {
      obj.lastLoginAt = this.lastSession.createdAt;
      obj.lastLoginIP = this.lastSession.ipAddress;
    }

    // Include sensitive data if requested
    if (includeSensitive) {
      obj.lastLoginAt = this.lastLoginAt;
      obj.loginCount = this.loginCount;
      obj.failedLoginAttempts = this.failedLoginAttempts;
      obj.lockedUntil = this.lockedUntil;
      obj.twoFactorEnabled = this.twoFactorEnabled;
      obj.twoFactorMethod = this.twoFactorMethod;
    }

    return obj;
  }

  /**
   * Convert to public profile (safe for public display)
   * @returns {Object} Public profile object
   */
  toPublicProfile() {
    return {
      id: this.id,
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email, // Consider removing email for public profiles
      role: this.role,
      avatar: this.avatar,
      bio: this.bio,
      fullName: this.getFullName(),
      initials: this.getInitials(),
      emailVerified: this.emailVerified,
      createdAt: this.createdAt
    };
  }

  /**
   * Convert to minimal profile (for lists, etc.)
   * @returns {Object} Minimal profile object
   */
  toMinimalProfile() {
    return {
      id: this.id,
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      role: this.role,
      avatar: this.avatar,
      fullName: this.getFullName(),
      initials: this.getInitials()
    };
  }

  /**
   * Sanitize for logging (remove sensitive data)
   * @returns {Object} Sanitized object
   */
  toSanitizedObject() {
    const obj = this.toObject();
    // Remove sensitive fields
    delete obj.email;
    delete obj.phone;
    delete obj.lastLoginIP;
    return obj;
  }

  /**
   * Get user status information
   * @returns {Object} Status information
   */
  getStatusInfo() {
    return {
      isActive: this.isActive(),
      isLocked: this.isLocked(),
      isEmailVerified: this.emailVerified,
      hasTwoFactor: this.hasTwoFactorEnabled(),
      lastLoginAt: this.lastLoginAt || this.lastSession?.createdAt,
      failedAttempts: this.failedLoginAttempts || 0
    };
  }
}

module.exports = UserProfileDto;
