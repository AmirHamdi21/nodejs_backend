/**
 * Data Transfer Object for course data
 */
class CourseDto {
  constructor(course) {
    this.id = course.id;
    this.title = course.title;
    this.description = course.description;
    this.category = course.category;
    this.level = course.level;
    this.price = course.price;
    this.maxStudents = course.maxStudents;
    this.currentStudents = course.currentStudents || 0;
    this.duration = course.duration;
    this.startDate = course.startDate;
    this.endDate = course.endDate;
    this.status = course.status;
    this.thumbnail = course.thumbnail;
    this.prerequisites = course.prerequisites;
    this.learningObjectives = course.learningObjectives;
    this.tags = course.tags;
    this.rating = course.rating || 0;
    this.reviewCount = course.reviewCount || 0;
    this.createdAt = course.createdAt;
    this.updatedAt = course.updatedAt;

    // Include instructor information if available
    if (course.Instructor) {
      this.instructor = {
        id: course.Instructor.id,
        firstName: course.Instructor.firstName,
        lastName: course.Instructor.lastName,
        bio: course.Instructor.bio,
        profileImage: course.Instructor.profileImage
      };
    }

    // Include enrollment status for authenticated users
    if (course.enrollmentStatus) {
      this.enrollmentStatus = course.enrollmentStatus;
      this.enrollmentDate = course.enrollmentDate;
      this.progress = course.progress || 0;
    }
  }

  /**
   * Convert to plain object for API response
   * @returns {Object} Plain object representation
   */
  toObject() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      category: this.category,
      level: this.level,
      price: this.price,
      maxStudents: this.maxStudents,
      currentStudents: this.currentStudents,
      duration: this.duration,
      startDate: this.startDate,
      endDate: this.endDate,
      status: this.status,
      thumbnail: this.thumbnail,
      prerequisites: this.prerequisites,
      learningObjectives: this.learningObjectives,
      tags: this.tags,
      rating: this.rating,
      reviewCount: this.reviewCount,
      instructor: this.instructor,
      enrollmentStatus: this.enrollmentStatus,
      enrollmentDate: this.enrollmentDate,
      progress: this.progress,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  /**
   * Create a summary view (for lists)
   * @returns {Object} Summary object
   */
  toSummary() {
    return {
      id: this.id,
      title: this.title,
      description: this.description?.substring(0, 200) + '...',
      category: this.category,
      level: this.level,
      price: this.price,
      rating: this.rating,
      reviewCount: this.reviewCount,
      thumbnail: this.thumbnail,
      instructor: this.instructor,
      enrollmentStatus: this.enrollmentStatus
    };
  }
}

/**
 * Data Transfer Object for course creation
 */
class CourseCreateDto {
  constructor(data) {
    this.title = data.title?.trim();
    this.description = data.description?.trim();
    this.category = data.category?.trim();
    this.level = data.level;
    this.price = data.price;
    this.maxStudents = data.maxStudents;
    this.duration = data.duration;
    this.startDate = data.startDate;
    this.endDate = data.endDate;
    this.thumbnail = data.thumbnail;
    this.prerequisites = data.prerequisites;
    this.learningObjectives = data.learningObjectives;
    this.tags = data.tags;
  }

  /**
   * Validate the DTO data
   * @returns {Object} Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    if (!this.title || this.title.length < 3 || this.title.length > 200) {
      errors.push('Title must be between 3 and 200 characters');
    }

    if (!this.description || this.description.length < 10 || this.description.length > 2000) {
      errors.push('Description must be between 10 and 2000 characters');
    }

    if (this.category && this.category.length > 50) {
      errors.push('Category must not exceed 50 characters');
    }

    if (this.level && !['beginner', 'intermediate', 'advanced'].includes(this.level)) {
      errors.push('Level must be beginner, intermediate, or advanced');
    }

    if (this.price !== undefined && (this.price < 0 || this.price > 10000)) {
      errors.push('Price must be between 0 and 10000');
    }

    if (this.maxStudents && (this.maxStudents < 1 || this.maxStudents > 1000)) {
      errors.push('Maximum students must be between 1 and 1000');
    }

    if (this.duration && (this.duration < 1 || this.duration > 365)) {
      errors.push('Duration must be between 1 and 365 days');
    }

    if (this.startDate && this.endDate) {
      const start = new Date(this.startDate);
      const end = new Date(this.endDate);
      if (end <= start) {
        errors.push('End date must be after start date');
      }
    }

    if (this.prerequisites && !Array.isArray(this.prerequisites)) {
      errors.push('Prerequisites must be an array');
    }

    if (this.learningObjectives && !Array.isArray(this.learningObjectives)) {
      errors.push('Learning objectives must be an array');
    }

    if (this.tags && !Array.isArray(this.tags)) {
      errors.push('Tags must be an array');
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
      title: this.title,
      description: this.description,
      category: this.category,
      level: this.level,
      price: this.price,
      maxStudents: this.maxStudents,
      duration: this.duration,
      startDate: this.startDate,
      endDate: this.endDate,
      thumbnail: this.thumbnail,
      prerequisites: this.prerequisites,
      learningObjectives: this.learningObjectives,
      tags: this.tags,
      status: 'draft' // Default status
    };
  }
}

/**
 * Data Transfer Object for course update
 */
class CourseUpdateDto {
  constructor(data) {
    this.title = data.title?.trim();
    this.description = data.description?.trim();
    this.category = data.category?.trim();
    this.level = data.level;
    this.price = data.price;
    this.maxStudents = data.maxStudents;
    this.duration = data.duration;
    this.startDate = data.startDate;
    this.endDate = data.endDate;
    this.thumbnail = data.thumbnail;
    this.prerequisites = data.prerequisites;
    this.learningObjectives = data.learningObjectives;
    this.tags = data.tags;
  }

  /**
   * Validate the DTO data
   * @returns {Object} Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    if (this.title && (this.title.length < 3 || this.title.length > 200)) {
      errors.push('Title must be between 3 and 200 characters');
    }

    if (this.description && (this.description.length < 10 || this.description.length > 2000)) {
      errors.push('Description must be between 10 and 2000 characters');
    }

    if (this.category && this.category.length > 50) {
      errors.push('Category must not exceed 50 characters');
    }

    if (this.level && !['beginner', 'intermediate', 'advanced'].includes(this.level)) {
      errors.push('Level must be beginner, intermediate, or advanced');
    }

    if (this.price !== undefined && (this.price < 0 || this.price > 10000)) {
      errors.push('Price must be between 0 and 10000');
    }

    if (this.maxStudents && (this.maxStudents < 1 || this.maxStudents > 1000)) {
      errors.push('Maximum students must be between 1 and 1000');
    }

    if (this.duration && (this.duration < 1 || this.duration > 365)) {
      errors.push('Duration must be between 1 and 365 days');
    }

    if (this.startDate && this.endDate) {
      const start = new Date(this.startDate);
      const end = new Date(this.endDate);
      if (end <= start) {
        errors.push('End date must be after start date');
      }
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
    const result = {};

    if (this.title !== undefined) result.title = this.title;
    if (this.description !== undefined) result.description = this.description;
    if (this.category !== undefined) result.category = this.category;
    if (this.level !== undefined) result.level = this.level;
    if (this.price !== undefined) result.price = this.price;
    if (this.maxStudents !== undefined) result.maxStudents = this.maxStudents;
    if (this.duration !== undefined) result.duration = this.duration;
    if (this.startDate !== undefined) result.startDate = this.startDate;
    if (this.endDate !== undefined) result.endDate = this.endDate;
    if (this.thumbnail !== undefined) result.thumbnail = this.thumbnail;
    if (this.prerequisites !== undefined) result.prerequisites = this.prerequisites;
    if (this.learningObjectives !== undefined) result.learningObjectives = this.learningObjectives;
    if (this.tags !== undefined) result.tags = this.tags;

    return result;
  }
}

module.exports = {
  CourseDto,
  CourseCreateDto,
  CourseUpdateDto
};
