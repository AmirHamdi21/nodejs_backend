const db = require('../models');

class QuizRepository {
  // Find quiz by ID
  async findById(id, options = {}) {
    return await db.Quiz.findByPk(id, options);
  }

  // Find quizzes by course
  async findByCourse(courseId, options = {}) {
    return await db.Quiz.findAll({
      where: { courseId },
      ...options
    });
  }

  // Find all quizzes
  async findAll(options = {}) {
    const {
      where = {},
      include = [],
      order = [['createdAt', 'DESC']],
      limit,
      offset
    } = options;

    return await db.Quiz.findAll({
      where,
      include,
      order,
      limit,
      offset
    });
  }

  // Find and count quizzes
  async findAndCountAll(options = {}) {
    const {
      where = {},
      include = [],
      order = [['createdAt', 'DESC']],
      limit,
      offset
    } = options;

    return await db.Quiz.findAndCountAll({
      where,
      include,
      order,
      limit,
      offset
    });
  }

  // Create new quiz
  async create(quizData) {
    return await db.Quiz.create(quizData);
  }

  // Update quiz
  async update(id, updateData) {
    const quiz = await this.findById(id);
    if (!quiz) return null;

    await quiz.update(updateData);
    return quiz;
  }

  // Delete quiz
  async delete(id) {
    const quiz = await this.findById(id);
    if (!quiz) return null;

    await quiz.destroy();
    return quiz;
  }

  // Count quizzes
  async count(options = {}) {
    const { where = {} } = options;
    return await db.Quiz.count({ where });
  }

  // Check if quiz exists
  async exists(id) {
    const count = await this.count({ where: { id } });
    return count > 0;
  }

  // Get quiz with questions
  async getQuizWithQuestions(id) {
    return await this.findById(id, {
      include: [{
        model: db.QuizQuestion,
        as: 'questions',
        include: [{
          model: db.QuizOption,
          as: 'options'
        }],
        order: [['order', 'ASC']]
      }]
    });
  }

  // Get quizzes for course with attempt status
  async getQuizzesForCourse(courseId, userId = null) {
    const quizzes = await this.findByCourse(courseId, {
      where: { isActive: true },
      order: [['createdAt', 'ASC']]
    });

    if (!userId) return quizzes;

    // Add attempt status for each quiz
    const quizzesWithStatus = await Promise.all(
      quizzes.map(async (quiz) => {
        const attempts = await this.getUserAttempts(quiz.id, userId);
        const bestAttempt = attempts.length > 0 ? attempts.reduce((best, current) =>
          current.score > best.score ? current : best
        ) : null;

        return {
          ...quiz.toJSON(),
          attemptsCount: attempts.length,
          bestScore: bestAttempt ? bestAttempt.score : null,
          lastAttemptAt: bestAttempt ? bestAttempt.completedAt : null,
          canAttempt: attempts.length < quiz.maxAttempts || quiz.maxAttempts === 0
        };
      })
    );

    return quizzesWithStatus;
  }

  // Start quiz attempt
  async startAttempt(quizId, userId) {
    const quiz = await this.findById(quizId);
    if (!quiz) throw new Error('Quiz not found');

    // Check if user can attempt the quiz
    const attempts = await this.getUserAttempts(quizId, userId);
    if (quiz.maxAttempts > 0 && attempts.length >= quiz.maxAttempts) {
      throw new Error('Maximum attempts reached');
    }

    // Check if quiz is still available
    if (quiz.availableUntil && new Date() > new Date(quiz.availableUntil)) {
      throw new Error('Quiz is no longer available');
    }

    return await db.QuizAttempt.create({
      quizId,
      userId,
      startedAt: new Date(),
      status: 'in_progress'
    });
  }

  // Submit quiz attempt
  async submitAttempt(attemptId, answers) {
    const attempt = await db.QuizAttempt.findByPk(attemptId, {
      include: [{ model: db.Quiz, as: 'quiz' }]
    });

    if (!attempt) throw new Error('Attempt not found');
    if (attempt.status !== 'in_progress') throw new Error('Attempt already completed');

    const quiz = attempt.quiz;
    let correctAnswers = 0;
    let totalQuestions = quiz.questions ? quiz.questions.length : 0;

    // Calculate score
    for (const answer of answers) {
      const question = await db.QuizQuestion.findByPk(answer.questionId);
      if (question && answer.selectedOptionId === question.correctOptionId) {
        correctAnswers++;
      }
    }

    const score = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;

    // Save answers
    await Promise.all(
      answers.map(answer =>
        db.QuizAnswer.create({
          attemptId,
          questionId: answer.questionId,
          selectedOptionId: answer.selectedOptionId
        })
      )
    );

    // Update attempt
    await attempt.update({
      completedAt: new Date(),
      score,
      status: 'completed'
    });

    return attempt;
  }

  // Get user attempts for quiz
  async getUserAttempts(quizId, userId, options = {}) {
    return await db.QuizAttempt.findAll({
      where: { quizId, userId },
      order: [['completedAt', 'DESC']],
      ...options
    });
  }

  // Get attempt details
  async getAttemptDetails(attemptId) {
    return await db.QuizAttempt.findByPk(attemptId, {
      include: [
        { model: db.Quiz, as: 'quiz' },
        {
          model: db.QuizAnswer,
          as: 'answers',
          include: [
            {
              model: db.QuizQuestion,
              as: 'question',
              include: [{
                model: db.QuizOption,
                as: 'options'
              }]
            },
            { model: db.QuizOption, as: 'selectedOption' }
          ]
        }
      ]
    });
  }

  // Get quiz statistics
  async getQuizStats(quizId) {
    const [stats] = await db.QuizAttempt.findAll({
      where: { quizId, status: 'completed' },
      attributes: [
        [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'totalAttempts'],
        [db.Sequelize.fn('AVG', db.Sequelize.col('score')), 'averageScore'],
        [db.Sequelize.fn('MAX', db.Sequelize.col('score')), 'highestScore'],
        [db.Sequelize.fn('MIN', db.Sequelize.col('score')), 'lowestScore']
      ],
      raw: true
    });

    return {
      totalAttempts: parseInt(stats.totalAttempts) || 0,
      averageScore: parseFloat(stats.averageScore) || 0,
      highestScore: parseFloat(stats.highestScore) || null,
      lowestScore: parseFloat(stats.lowestScore) || null
    };
  }

  // Add question to quiz
  async addQuestion(quizId, questionData) {
    const { question, options, correctOptionIndex } = questionData;

    const questionRecord = await db.QuizQuestion.create({
      quizId,
      question,
      order: await this.getNextQuestionOrder(quizId)
    });

    // Create options
    const optionRecords = await Promise.all(
      options.map((optionText, index) =>
        db.QuizOption.create({
          questionId: questionRecord.id,
          option: optionText,
          order: index
        })
      )
    );

    // Set correct option
    if (correctOptionIndex >= 0 && correctOptionIndex < optionRecords.length) {
      await questionRecord.update({
        correctOptionId: optionRecords[correctOptionIndex].id
      });
    }

    return questionRecord;
  }

  // Get next question order
  async getNextQuestionOrder(quizId) {
    const lastQuestion = await db.QuizQuestion.findOne({
      where: { quizId },
      order: [['order', 'DESC']]
    });

    return lastQuestion ? lastQuestion.order + 1 : 1;
  }

  // Find quizzes by criteria
  async findByCriteria(criteria = {}) {
    const where = {};

    if (criteria.courseId) where.courseId = criteria.courseId;
    if (criteria.title) where.title = { [db.Sequelize.Op.like]: `%${criteria.title}%` };
    if (criteria.isActive !== undefined) where.isActive = criteria.isActive;
    if (criteria.availableFrom) where.availableFrom = { [db.Sequelize.Op.lte]: criteria.availableFrom };
    if (criteria.availableUntil) where.availableUntil = { [db.Sequelize.Op.gte]: criteria.availableUntil };

    return await this.findAll({ where, ...criteria.options });
  }

  // Toggle quiz active status
  async toggleActive(id) {
    const quiz = await this.findById(id);
    if (!quiz) return null;

    return await this.update(id, { isActive: !quiz.isActive });
  }
}

module.exports = new QuizRepository();
