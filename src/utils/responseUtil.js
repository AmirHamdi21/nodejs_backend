/**
 * Response utility functions for standardized API responses
 */
class ResponseUtil {
  /**
   * Send success response
   * @param {Object} res - Express response object
   * @param {Object} data - Response data
   * @param {string} message - Success message
   * @param {number} statusCode - HTTP status code (default: 200)
   * @param {Object} meta - Additional metadata
   */
  static success(res, data = null, message = 'Success', statusCode = 200, meta = null) {
    const response = {
      success: true,
      message,
      timestamp: new Date().toISOString(),
      data
    };

    if (meta) {
      response.meta = meta;
    }

    return res.status(statusCode).json(response);
  }

  /**
   * Send error response
   * @param {Object} res - Express response object
   * @param {string} code - Error code
   * @param {string} message - Error message
   * @param {Array} details - Error details
   * @param {number} statusCode - HTTP status code (default: 400)
   */
  static error(res, code, message, details = [], statusCode = 400) {
    const response = {
      success: false,
      error: {
        code,
        message,
        details,
        timestamp: new Date().toISOString(),
        path: res.req?.originalUrl || res.req?.url || ''
      }
    };

    return res.status(statusCode).json(response);
  }

  /**
   * Send validation error response
   * @param {Object} res - Express response object
   * @param {Array} errors - Validation errors
   */
  static validationError(res, errors = []) {
    return this.error(res, 'VALIDATION_ERROR', 'Validation failed', errors, 422);
  }

  /**
   * Send not found response
   * @param {Object} res - Express response object
   * @param {string} resource - Resource name (optional)
   */
  static notFound(res, resource = 'Resource') {
    return this.error(res, 'NOT_FOUND', `${resource} not found`, [], 404);
  }

  /**
   * Send unauthorized response
   * @param {Object} res - Express response object
   * @param {string} message - Custom message (optional)
   */
  static unauthorized(res, message = 'Unauthorized access') {
    return this.error(res, 'UNAUTHORIZED', message, [], 401);
  }

  /**
   * Send forbidden response
   * @param {Object} res - Express response object
   * @param {string} message - Custom message (optional)
   */
  static forbidden(res, message = 'Access forbidden') {
    return this.error(res, 'FORBIDDEN', message, [], 403);
  }

  /**
   * Send conflict response
   * @param {Object} res - Express response object
   * @param {string} message - Custom message (optional)
   */
  static conflict(res, message = 'Resource conflict') {
    return this.error(res, 'CONFLICT', message, [], 409);
  }

  /**
   * Send internal server error response
   * @param {Object} res - Express response object
   * @param {string} message - Custom message (optional)
   */
  static internalError(res, message = 'Internal server error') {
    return this.error(res, 'INTERNAL_ERROR', message, [], 500);
  }

  /**
   * Send created response
   * @param {Object} res - Express response object
   * @param {Object} data - Created resource data
   * @param {string} message - Success message
   */
  static created(res, data = null, message = 'Resource created successfully') {
    return this.success(res, data, message, 201);
  }

  /**
   * Send no content response
   * @param {Object} res - Express response object
   */
  static noContent(res) {
    return res.status(204).send();
  }

  /**
   * Send paginated response
   * @param {Object} res - Express response object
   * @param {Array} data - Paginated data
   * @param {Object} pagination - Pagination metadata
   * @param {string} message - Success message
   */
  static paginated(res, data, pagination, message = 'Data retrieved successfully') {
    const meta = {
      pagination: {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: pagination.total || 0,
        totalPages: pagination.totalPages || 0,
        hasNext: pagination.hasNext || false,
        hasPrev: pagination.hasPrev || false
      }
    };

    return this.success(res, data, message, 200, meta);
  }

  /**
   * Send file download response
   * @param {Object} res - Express response object
   * @param {Buffer|Stream} fileData - File data
   * @param {string} filename - File name
   * @param {string} mimeType - MIME type
   */
  static download(res, fileData, filename, mimeType = 'application/octet-stream') {
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', mimeType);
    return res.send(fileData);
  }

  /**
   * Send stream response
   * @param {Object} res - Express response object
   * @param {Stream} stream - Data stream
   * @param {string} mimeType - MIME type
   */
  static stream(res, stream, mimeType = 'application/octet-stream') {
    res.setHeader('Content-Type', mimeType);
    return stream.pipe(res);
  }

  /**
   * Send redirect response
   * @param {Object} res - Express response object
   * @param {string} url - Redirect URL
   * @param {number} statusCode - HTTP status code (default: 302)
   */
  static redirect(res, url, statusCode = 302) {
    return res.status(statusCode).redirect(url);
  }

  /**
   * Send health check response
   * @param {Object} res - Express response object
   * @param {Object} healthData - Health check data
   */
  static healthCheck(res, healthData = {}) {
    const data = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      ...healthData
    };

    return this.success(res, data, 'Service is healthy', 200);
  }

  /**
   * Format validation errors from express-validator
   * @param {Array} errors - Express-validator errors
   * @returns {Array} Formatted error messages
   */
  static formatValidationErrors(errors) {
    return errors.array().map(error => ({
      field: error.param,
      message: error.msg,
      value: error.value
    }));
  }

  /**
   * Create pagination metadata
   * @param {number} page - Current page
   * @param {number} limit - Items per page
   * @param {number} total - Total items
   * @returns {Object} Pagination metadata
   */
  static createPaginationMeta(page, limit, total) {
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return {
      page,
      limit,
      total,
      totalPages,
      hasNext,
      hasPrev
    };
  }

  /**
   * Create meta object for responses
   * @param {Object} data - Meta data
   * @returns {Object} Meta object
   */
  static createMeta(data) {
    return {
      ...data,
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '1.0.0'
    };
  }
}

module.exports = ResponseUtil;
