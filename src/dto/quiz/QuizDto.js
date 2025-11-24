/**
 * Data Transfer Object for quiz data
 */
class QuizDto {
  constructor(quiz) {
    this.id = quiz.id;
    this.courseId = quiz.courseId;
    this.title = quiz.title;
    this.description = quiz.description;
    this.duration = quiz.duration; // in minutes
    this.passingScore = quiz.passingScore; // percentage
    this.maxAttempts = quiz.maxAttempts;
    this.questions = quiz.questions;
    this.status = quiz.status;
    this.createdAt = quiz.createdAt;
    this.updatedAt = quiz.updatedAt;

    // Include course information if available
    if (quiz.Course) {
      this.course = {
        id: quiz.Course.id,
        title: quiz.Course.title,
        category: quiz.Course.category
      };
    }

    // Include attempt information for students
    if (quiz.attempt) {
      this.attempt = {
        id: quiz.attempt.id,
        score: quiz.attempt.score,
        passed: quiz.attempt.passed,
        startedAt: quiz.attempt.startedAt,
        completedAt: quiz.attempt.completedAt,
        attemptNumber: quiz.attempt.attemptNumber
      };
    }

    // Include statistics for instructors
    if (quiz.statistics) {
      this.statistics = {
        totalAttempts: quiz.statistics.totalAttempts,
        averageScore: quiz.statistics.averageScore,
        passRate: quiz.statistics.passRate,
        completionRate: quiz.statistics.completionRate
      };
    }
  }

  /**
   * Convert to plain object for API response
   * @returns {Object} Plain object representation
   */
  toObject() {
    return {
      id: this.id,
      courseId: this.courseId,
      title: this.title,
      description: this.description,
      duration: this.duration,
      passingScore: this.passingScore,
      maxAttempts: this.maxAttempts,
      questions: this.questions,
      status: this.status,
      course: this.course,
      attempt: this.attempt,
      statistics: this.statistics,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  /**
   * Create a student view (without answers)
   * @returns {Object} Student view object
   */
  toStudentView() {
    const studentQuestions = this.questions?.map(q => ({
      id: q.id,
      question: q.question,
      type: q.type,
      options: q.options, // Include options for multiple choice
      points: q.points
    }));

    return {
      id: this.id,
      courseId: this.courseId,
      title: this.title,
      description: this.description,
      duration: this.duration,
      passingScore: this.passingScore,
      maxAttempts: this.maxAttempts,
      questions: studentQuestions,
      status: this.status,
      course: this.course,
      attempt: this.attempt,
      createdAt: this.createdAt
    };
  }

  /**
   * Create an instructor view (with answers and statistics)
   * @returns {Object} Instructor view object
   */
  toInstructorView() {
    return {
      id: this.id,
      courseId: this.courseId,
      title: this.title,
      description: this.description,
      duration: this.duration,
      passingScore: this.passingScore,
      maxAttempts: this.maxAttempts,
      questions: this.questions,
      status: this.status,
      course: this.course,
      statistics: this.statistics,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

/**
 * Data Transfer Object for quiz creation
 */
class QuizCreateDto {
  constructor(data) {
    this.courseId = data.courseId;
    this.title = data.title?.trim();
    this.description = data.description?.trim();
    this.duration = data.duration;
    this.passingScore = data.passingScore;
    this.maxAttempts = data.maxAttempts;
    this.questions = data.questions;
  }

  /**
   * Validate the DTO data
   * @returns {Object} Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    if (!this.courseId || this.courseId < 1) {
      errors.push('Valid course ID is required');
    }

    if (!this.title || this.title.length < 3 || this.title.length > 200) {
      errors.push('Title must be between 3 and 200 characters');
    }

    if (this.description && this.description.length > 1000) {
      errors.push('Description must not exceed 1000 characters');
    }

    if (!this.duration || this.duration < 1 || this.duration > 180) {
      errors.push('Duration must be between 1 and 180 minutes');
    }

    if (this.passingScore !== undefined && (this.passingScore < 0 || this.passingScore > 100)) {
      errors.push('Passing score must be between 0 and 100');
    }

    if (this.maxAttempts && (this.maxAttempts < 1 || this.maxAttempts > 10)) {
      errors.push('Maximum attempts must be between 1 and 10');
    }

    if (!this.questions || !Array.isArray(this.questions) || this.questions.length === 0) {
      errors.push('At least one question is required');
    } else {
      this.questions.forEach((question, index) => {
        if (!question.question || question.question.length < 5 || question.question.length > 500) {
          errors.push(`Question ${index + 1}: Question text must be between 5 and 500 characters`);
        }

        if (!question.type || !['multiple_choice', 'true_false', 'short_answer', 'essay'].includes(question.type)) {
          errors.push(`Question ${index + 1}: Invalid question type`);
        }

        if (question.type === 'multiple_choice' && (!question.options || !Array.isArray(question.options) || question.options.length < 2 || question.options.length > 6)) {
          errors.push(`Question ${index + 1}: Multiple choice questions must have 2-6 options`);
        }

        if (question.type === 'multiple_choice' && !question.correctAnswer) {
          errors.push(`Question ${index + 1}: Correct answer is required for multiple choice questions`);
        }

        if (question.points && (question.points < 1 || question.points > 100)) {
          errors.push(`Question ${index + 1}: Points must be between 1 and 100`);
        }
      });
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
      courseId: this.courseId,
      title: this.title,
      description: this.description,
      duration: this.duration,
      passingScore: this.passingScore || 60, // Default 60%
      maxAttempts: this.maxAttempts || 3, // Default 3 attempts
      questions: this.questions,
      status: 'draft' // Default status
    };
  }
}

/**
 * Data Transfer Object for quiz update
 */
class QuizUpdateDto {
  constructor(data) {
    this.title = data.title?.trim();
    this.description = data.description?.trim();
    this.duration = data.duration;
    this.passingScore = data.passingScore;
    this.maxAttempts = data.maxAttempts;
    this.questions = data.questions;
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

    if (this.description && this.description.length > 1000) {
      errors.push('Description must not exceed 1000 characters');
    }

    if (this.duration && (this.duration < 1 || this.duration > 180)) {
      errors.push('Duration must be between 1 and 180 minutes');
    }

    if (this.passingScore !== undefined && (this.passingScore < 0 || this.passingScore > 100)) {
      errors.push('Passing score must be between 0 and 100');
    }

    if (this.maxAttempts && (this.maxAttempts < 1 || this.maxAttempts > 10)) {
      errors.push('Maximum attempts must be between 1 and 10');
    }

    if (this.questions && Array.isArray(this.questions)) {
      this.questions.forEach((question, index) => {
        if (question.question && (question.question.length < 5 || question.question.length > 500)) {
          errors.push(`Question ${index + 1}: Question text must be between 5 and 500 characters`);
        }

        if (question.type && !['multiple_choice', 'true_false', 'short_answer', 'essay'].includes(question.type)) {
          errors.push(`Question ${index + 1}: Invalid question type`);
        }

        if (question.points && (question.points < 1 || question.points > 100)) {
          errors.push(`Question ${index + 1}: Points must be between 1 and 100`);
        }
      });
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
    if (this.duration !== undefined) result.duration = this.duration;
    if (this.passingScore !== undefined) result.passingScore = this.passingScore;
    if (this.maxAttempts !== undefined) result.maxAttempts = this.maxAttempts;
    if (this.questions !== undefined) result.questions = this.questions;

    return result;
  }
}

/**
 * Data Transfer Object for quiz attempt
 */
class QuizAttemptDto {
  constructor(data) {
    this.quizId = data.quizId;
    this.answers = data.answers; // Array of {questionId, answer}
    this.startedAt = data.startedAt;
    this.completedAt = new Date();
  }

  /**
   * Validate the DTO data
   * @returns {Object} Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    if (!this.quizId || this.quizId < 1) {
      errors.push('Valid quiz ID is required');
    }

    if (!this.answers || !Array.isArray(this.answers)) {
      errors.push('Answers must be provided as an array');
    }

    if (!this.startedAt) {
      errors.push('Quiz start time is required');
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
      quizId: this.quizId,
      answers: this.answers,
      startedAt: this.startedAt,
      completedAt: this.completedAt
    };
  }
}

/**
 * Data Transfer Object for quiz results
 */
class QuizResultDto {
  constructor(attempt) {
    this.attemptId = attempt.id;
    this.quizId = attempt.quizId;
    this.score = attempt.score;
    this.passed = attempt.passed;
    this.totalQuestions = attempt.totalQuestions;
    this.correctAnswers = attempt.correctAnswers;
    this.startedAt = attempt.startedAt;
    this.completedAt = attempt.completedAt;
    this.attemptNumber = attempt.attemptNumber;
    this.timeSpent = attempt.timeSpent; // in minutes
    this.detailedResults = attempt.detailedResults; // per question results
  }

  /**
   * Convert to plain object for API response
   * @returns {Object} Plain object representation
   */
  toObject() {
    return {
      attemptId: this.attemptId,
      quizId: this.quizId,
      score: this.score,
      passed: this.passed,
      totalQuestions: this.totalQuestions,
      correctAnswers: this.correctAnswers,
      startedAt: this.startedAt,
      completedAt: this.completedAt,
      attemptNumber: this.attemptNumber,
      timeSpent: this.timeSpent,
      detailedResults: this.detailedResults
    };
  }
}

module.exports = {
  QuizDto,
  QuizCreateDto,
  QuizUpdateDto,
  QuizAttemptDto,
  QuizResultDto
};
