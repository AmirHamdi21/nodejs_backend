const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

/**
 * File utility functions for file operations and uploads
 */
class FileUtil {
  /**
   * Ensure directory exists, create if not
   * @param {string} dirPath - Directory path
   * @returns {Promise<void>}
   */
  static async ensureDirectoryExists(dirPath) {
    try {
      await fs.access(dirPath);
    } catch (error) {
      await fs.mkdir(dirPath, { recursive: true });
    }
  }

  /**
   * Generate unique filename
   * @param {string} originalName - Original filename
   * @param {string} prefix - Optional prefix
   * @returns {string} Unique filename
   */
  static generateUniqueFilename(originalName, prefix = '') {
    const extension = path.extname(originalName);
    const basename = path.basename(originalName, extension);
    const timestamp = Date.now();
    const randomId = uuidv4().substring(0, 8);

    return `${prefix}${basename}_${timestamp}_${randomId}${extension}`;
  }

  /**
   * Get file extension
   * @param {string} filename - Filename
   * @returns {string} File extension (lowercase)
   */
  static getFileExtension(filename) {
    return path.extname(filename).toLowerCase();
  }

  /**
   * Get file size in human readable format
   * @param {number} bytes - File size in bytes
   * @returns {string} Human readable file size
   */
  static formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Validate file type
   * @param {string} filename - Filename
   * @param {string[]} allowedTypes - Array of allowed file extensions
   * @returns {boolean} True if file type is allowed
   */
  static isValidFileType(filename, allowedTypes) {
    const extension = this.getFileExtension(filename);
    return allowedTypes.includes(extension);
  }

  /**
   * Validate file size
   * @param {number} size - File size in bytes
   * @param {number} maxSize - Maximum allowed size in bytes
   * @returns {boolean} True if file size is valid
   */
  static isValidFileSize(size, maxSize) {
    return size <= maxSize;
  }

  /**
   * Get MIME type from file extension
   * @param {string} filename - Filename
   * @returns {string} MIME type
   */
  static getMimeType(filename) {
    const extension = this.getFileExtension(filename);
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.bmp': 'image/bmp',
      '.webp': 'image/webp',
      '.svg': 'image/svg+xml',
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.xls': 'application/vnd.ms-excel',
      '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.ppt': 'application/vnd.ms-powerpoint',
      '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      '.txt': 'text/plain',
      '.csv': 'text/csv',
      '.zip': 'application/zip',
      '.rar': 'application/x-rar-compressed',
      '.mp4': 'video/mp4',
      '.avi': 'video/x-msvideo',
      '.mp3': 'audio/mpeg',
      '.wav': 'audio/wav'
    };

    return mimeTypes[extension] || 'application/octet-stream';
  }

  /**
   * Delete file safely
   * @param {string} filePath - File path to delete
   * @returns {Promise<boolean>} True if file was deleted
   */
  static async deleteFile(filePath) {
    try {
      await fs.unlink(filePath);
      return true;
    } catch (error) {
      console.error(`Error deleting file ${filePath}:`, error);
      return false;
    }
  }

  /**
   * Move file from one location to another
   * @param {string} sourcePath - Source file path
   * @param {string} destinationPath - Destination file path
   * @returns {Promise<boolean>} True if file was moved successfully
   */
  static async moveFile(sourcePath, destinationPath) {
    try {
      await this.ensureDirectoryExists(path.dirname(destinationPath));
      await fs.rename(sourcePath, destinationPath);
      return true;
    } catch (error) {
      console.error(`Error moving file from ${sourcePath} to ${destinationPath}:`, error);
      return false;
    }
  }

  /**
   * Copy file from one location to another
   * @param {string} sourcePath - Source file path
   * @param {string} destinationPath - Destination file path
   * @returns {Promise<boolean>} True if file was copied successfully
   */
  static async copyFile(sourcePath, destinationPath) {
    try {
      await this.ensureDirectoryExists(path.dirname(destinationPath));
      await fs.copyFile(sourcePath, destinationPath);
      return true;
    } catch (error) {
      console.error(`Error copying file from ${sourcePath} to ${destinationPath}:`, error);
      return false;
    }
  }

  /**
   * Get file stats
   * @param {string} filePath - File path
   * @returns {Promise<Object|null>} File stats or null if error
   */
  static async getFileStats(filePath) {
    try {
      const stats = await fs.stat(filePath);
      return {
        size: stats.size,
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime,
        isFile: stats.isFile(),
        isDirectory: stats.isDirectory()
      };
    } catch (error) {
      console.error(`Error getting stats for file ${filePath}:`, error);
      return null;
    }
  }

  /**
   * List files in directory
   * @param {string} dirPath - Directory path
   * @param {Object} options - Options for filtering
   * @returns {Promise<string[]>} Array of file names
   */
  static async listFiles(dirPath, options = {}) {
    try {
      const { extensions, recursive = false } = options;
      let files = [];

      if (recursive) {
        const items = await fs.readdir(dirPath, { withFileTypes: true });

        for (const item of items) {
          const fullPath = path.join(dirPath, item.name);

          if (item.isDirectory()) {
            const subFiles = await this.listFiles(fullPath, options);
            files.push(...subFiles.map(file => path.relative(dirPath, file)));
          } else if (item.isFile()) {
            if (!extensions || extensions.includes(this.getFileExtension(item.name))) {
              files.push(item.name);
            }
          }
        }
      } else {
        const items = await fs.readdir(dirPath);

        for (const item of items) {
          const fullPath = path.join(dirPath, item);
          const stats = await fs.stat(fullPath);

          if (stats.isFile()) {
            if (!extensions || extensions.includes(this.getFileExtension(item))) {
              files.push(item);
            }
          }
        }
      }

      return files;
    } catch (error) {
      console.error(`Error listing files in directory ${dirPath}:`, error);
      return [];
    }
  }

  /**
   * Clean up old files in directory
   * @param {string} dirPath - Directory path
   * @param {number} maxAge - Maximum age in milliseconds
   * @returns {Promise<number>} Number of files deleted
   */
  static async cleanupOldFiles(dirPath, maxAge) {
    try {
      const files = await fs.readdir(dirPath);
      let deletedCount = 0;

      for (const file of files) {
        const filePath = path.join(dirPath, file);
        const stats = await fs.stat(filePath);

        if (stats.isFile() && (Date.now() - stats.mtime.getTime()) > maxAge) {
          await fs.unlink(filePath);
          deletedCount++;
        }
      }

      return deletedCount;
    } catch (error) {
      console.error(`Error cleaning up old files in ${dirPath}:`, error);
      return 0;
    }
  }

  /**
   * Generate file upload path
   * @param {string} baseDir - Base directory
   * @param {string} category - File category (e.g., 'profiles', 'assignments')
   * @param {string} filename - Filename
   * @returns {string} Full file path
   */
  static generateUploadPath(baseDir, category, filename) {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    return path.join(baseDir, category, year.toString(), month, filename);
  }

  /**
   * Validate image file
   * @param {string} filename - Filename
   * @param {number} maxSize - Maximum file size in bytes
   * @returns {boolean} True if valid image file
   */
  static isValidImage(filename, maxSize = 5 * 1024 * 1024) {
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    return this.isValidFileType(filename, allowedExtensions);
  }

  /**
   * Validate document file
   * @param {string} filename - Filename
   * @param {number} maxSize - Maximum file size in bytes
   * @returns {boolean} True if valid document file
   */
  static isValidDocument(filename, maxSize = 10 * 1024 * 1024) {
    const allowedExtensions = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt'];
    return this.isValidFileType(filename, allowedExtensions);
  }
}

module.exports = FileUtil;
