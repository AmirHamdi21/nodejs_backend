const winston = require('winston');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Define log levels
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4
};

// Define log colors
const logColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'blue'
};

winston.addColors(logColors);

// Create Winston logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  levels: logLevels,
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'lms-backend' },
  transports: [
    // Error log file
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      )
    }),

    // Combined log file
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    }),

    // Access log file for HTTP requests
    new winston.transports.File({
      filename: path.join(logsDir, 'access.log'),
      level: 'http',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.printf(({ timestamp, level, message, ...meta }) => {
          return JSON.stringify({
            timestamp,
            level,
            message,
            ...meta
          });
        })
      )
    })
  ]
});

// Add console transport for development
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize({ all: true }),
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.printf(({ timestamp, level, message, ...meta }) => {
        let metaStr = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : '';
        return `${timestamp} [${level}]: ${message}${metaStr}`;
      })
    )
  }));
}

// Morgan stream for HTTP request logging
const morganStream = {
  write: (message) => {
    logger.http(message.trim());
  }
};

// Morgan format based on environment
const morganFormat = process.env.NODE_ENV === 'production'
  ? 'combined'
  : ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" - :response-time ms';

// Request logger middleware
const requestLogger = morgan(morganFormat, {
  stream: morganStream,
  skip: (req, res) => {
    // Skip logging for health checks and static files in production
    return process.env.NODE_ENV === 'production' &&
           (req.url === '/health' || req.url.startsWith('/static/'));
  }
});

// Error logger middleware
const errorLogger = (error, req, res, next) => {
  const errorInfo = {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user ? req.user.id : null,
    timestamp: new Date().toISOString()
  };

  logger.error('Application Error', errorInfo);
  next(error);
};

// Performance logger middleware
const performanceLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logLevel = duration > 5000 ? 'warn' : duration > 1000 ? 'info' : 'debug';

    logger.log(logLevel, 'Request Performance', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userId: req.user ? req.user.id : null,
      ip: req.ip
    });
  });

  next();
};

// Security logger middleware
const securityLogger = (req, res, next) => {
  // Log security-related events
  const securityEvents = [
    'login',
    'logout',
    'password_reset',
    'password_change',
    'role_change',
    'permission_change'
  ];

  if (securityEvents.some(event => req.url.includes(event))) {
    logger.warn('Security Event', {
      event: req.url.split('/').pop(),
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user ? req.user.id : null,
      timestamp: new Date().toISOString()
    });
  }

  next();
};

// Custom logging functions
const logRequest = (level, message, meta = {}) => {
  logger.log(level, message, {
    ...meta,
    timestamp: new Date().toISOString()
  });
};

const logError = (error, meta = {}) => {
  logger.error('Error occurred', {
    message: error.message,
    stack: error.stack,
    ...meta,
    timestamp: new Date().toISOString()
  });
};

const logSecurityEvent = (event, meta = {}) => {
  logger.warn('Security Event', {
    event,
    ...meta,
    timestamp: new Date().toISOString()
  });
};

const logPerformance = (operation, duration, meta = {}) => {
  const level = duration > 5000 ? 'warn' : 'info';
  logger.log(level, 'Performance Metric', {
    operation,
    duration: `${duration}ms`,
    ...meta,
    timestamp: new Date().toISOString()
  });
};

// Database query logger (for development)
const queryLogger = (sql, timing) => {
  if (process.env.NODE_ENV === 'development') {
    logger.debug('Database Query', {
      sql,
      timing: `${timing}ms`,
      timestamp: new Date().toISOString()
    });
  }
};

module.exports = {
  logger,
  requestLogger,
  errorLogger,
  performanceLogger,
  securityLogger,
  logRequest,
  logError,
  logSecurityEvent,
  logPerformance,
  queryLogger
};
