const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { ValidationError } = require('../exceptions');
require('dotenv').config();

// Ensure upload directories exist
const createUploadDirs = () => {
  const dirs = [
    path.join(__dirname, '../../uploads'),
    path.join(__dirname, '../../uploads/profiles'),
    path.join(__dirname, '../../uploads/assignments'),
    path.join(__dirname, '../../uploads/materials'),
    path.join(__dirname, '../../uploads/temp')
  ];

  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

createUploadDirs();

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = path.join(__dirname, '../../uploads/temp');

    // Determine upload path based on field name
    if (file.fieldname === 'profileImage') {
      uploadPath = path.join(__dirname, '../../uploads/profiles');
    } else if (file.fieldname === 'assignment') {
      uploadPath = path.join(__dirname, '../../uploads/assignments');
    } else if (file.fieldname === 'material') {
      uploadPath = path.join(__dirname, '../../uploads/materials');
    }

    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp and random string
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    const basename = path.basename(file.originalname, extension);
    const sanitizedBasename = basename.replace(/[^a-zA-Z0-9]/g, '_');

    cb(null, `${sanitizedBasename}-${uniqueSuffix}${extension}`);
  }
});

// File filter for images
const imageFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ValidationError('Only image files (JPEG, PNG, GIF, WebP) are allowed'), false);
  }
};

// File filter for documents
const documentFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'application/rtf'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ValidationError('Only document files (PDF, DOC, DOCX, TXT, RTF) are allowed'), false);
  }
};

// File filter for assignments (documents + images)
const assignmentFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'application/rtf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ValidationError('Only document and image files are allowed for assignments'), false);
  }
};

// File filter for course materials (documents + videos)
const materialFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'application/rtf',
    'video/mp4',
    'video/avi',
    'video/mov',
    'video/wmv',
    'video/flv',
    'video/webm'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ValidationError('Only document and video files are allowed for course materials'), false);
  }
};

// General file filter
const generalFileFilter = (req, file, cb) => {
  // Allow all file types but check size limits
  cb(null, true);
};

// Create multer instances with different configurations

// Single file upload
const uploadSingle = multer({
  storage,
  fileFilter: generalFileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB default
  }
}).single('file');

// Multiple files upload
const uploadMultiple = multer({
  storage,
  fileFilter: generalFileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB per file
    files: 10 // Maximum 10 files
  }
}).array('files', 10);

// Profile image upload (images only, 2MB)
const profileImageUpload = multer({
  storage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 2 * 1024 * 1024 // 2MB
  }
}).single('profileImage');

// Assignment upload (documents + images, 10MB)
const assignmentUpload = multer({
  storage,
  fileFilter: assignmentFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  }
}).single('assignment');

// Course material upload (documents + videos, 50MB)
const materialUpload = multer({
  storage,
  fileFilter: materialFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB
  }
}).single('material');

// Multiple assignment uploads
const assignmentMultipleUpload = multer({
  storage,
  fileFilter: assignmentFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB per file
    files: 5 // Maximum 5 files
  }
}).array('assignments', 5);

// Multiple material uploads
const materialMultipleUpload = multer({
  storage,
  fileFilter: materialFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB per file
    files: 10 // Maximum 10 files
  }
}).array('materials', 10);

// Error handling wrapper for multer
const handleMulterError = (uploadFunction) => {
  return (req, res, next) => {
    uploadFunction(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        // Multer-specific errors
        let message = 'File upload error';

        switch (err.code) {
          case 'LIMIT_FILE_SIZE':
            message = 'File size exceeds the maximum allowed size';
            break;
          case 'LIMIT_FILE_COUNT':
            message = 'Too many files uploaded';
            break;
          case 'LIMIT_FIELD_KEY':
            message = 'File field name is too long';
            break;
          case 'LIMIT_FIELD_VALUE':
            message = 'File field value is too long';
            break;
          case 'LIMIT_FIELD_COUNT':
            message = 'Too many fields in the form';
            break;
          case 'LIMIT_UNEXPECTED_FILE':
            message = 'Unexpected file field';
            break;
          default:
            message = 'File upload failed';
        }

        return next(new ValidationError(message));
      } else if (err) {
        // Other errors
        return next(err);
      }

      // No errors, proceed
      next();
    });
  };
};

// File cleanup utility
const cleanupUploadedFiles = (files) => {
  if (!files) return;

  const fileArray = Array.isArray(files) ? files : [files];

  fileArray.forEach(file => {
    if (file && file.path && fs.existsSync(file.path)) {
      try {
        fs.unlinkSync(file.path);
      } catch (error) {
        console.error('Error cleaning up file:', file.path, error);
      }
    }
  });
};

// File validation utility
const validateFileExists = (filePath) => {
  return fs.existsSync(filePath);
};

// Get file info utility
const getFileInfo = (filePath) => {
  if (!validateFileExists(filePath)) {
    return null;
  }

  const stats = fs.statSync(filePath);
  const extension = path.extname(filePath).toLowerCase();

  return {
    path: filePath,
    size: stats.size,
    extension,
    mimeType: getMimeType(extension),
    createdAt: stats.birthtime,
    modifiedAt: stats.mtime
  };
};

// MIME type utility
const getMimeType = (extension) => {
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.txt': 'text/plain',
    '.rtf': 'application/rtf',
    '.mp4': 'video/mp4',
    '.avi': 'video/avi',
    '.mov': 'video/quicktime',
    '.wmv': 'video/x-ms-wmv',
    '.flv': 'video/x-flv',
    '.webm': 'video/webm'
  };

  return mimeTypes[extension] || 'application/octet-stream';
};

module.exports = {
  uploadSingle: handleMulterError(uploadSingle),
  uploadMultiple: handleMulterError(uploadMultiple),
  profileImageUpload: handleMulterError(profileImageUpload),
  assignmentUpload: handleMulterError(assignmentUpload),
  materialUpload: handleMulterError(materialUpload),
  assignmentMultipleUpload: handleMulterError(assignmentMultipleUpload),
  materialMultipleUpload: handleMulterError(materialMultipleUpload),
  cleanupUploadedFiles,
  validateFileExists,
  getFileInfo,
  getMimeType
};
