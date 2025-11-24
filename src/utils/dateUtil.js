/**
 * Date utility functions for formatting and manipulation
 */
class DateUtil {
  /**
   * Format date to ISO string
   * @param {Date|string} date - Date to format
   * @returns {string} ISO formatted date
   */
  static toISOString(date) {
    const d = new Date(date);
    return d.toISOString();
  }

  /**
   * Format date to readable string
   * @param {Date|string} date - Date to format
   * @param {string} locale - Locale for formatting (default: 'en-US')
   * @returns {string} Readable date string
   */
  static toReadableString(date, locale = 'en-US') {
    const d = new Date(date);
    return d.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  /**
   * Format date and time to readable string
   * @param {Date|string} date - Date to format
   * @param {string} locale - Locale for formatting (default: 'en-US')
   * @returns {string} Readable date and time string
   */
  static toReadableDateTime(date, locale = 'en-US') {
    const d = new Date(date);
    return d.toLocaleString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Format date to short date string (MM/DD/YYYY)
   * @param {Date|string} date - Date to format
   * @returns {string} Short date string
   */
  static toShortDate(date) {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    return `${month}/${day}/${year}`;
  }

  /**
   * Format time to readable string
   * @param {Date|string} date - Date to format
   * @param {boolean} use24Hour - Use 24-hour format (default: false)
   * @returns {string} Time string
   */
  static toTimeString(date, use24Hour = false) {
    const d = new Date(date);
    return d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: !use24Hour
    });
  }

  /**
   * Get relative time string (e.g., "2 hours ago")
   * @param {Date|string} date - Date to compare
   * @returns {string} Relative time string
   */
  static toRelativeTime(date) {
    const now = new Date();
    const d = new Date(date);
    const diffInSeconds = Math.floor((now - d) / 1000);

    if (diffInSeconds < 60) {
      return diffInSeconds <= 1 ? 'just now' : `${diffInSeconds} seconds ago`;
    }

    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
      return diffInMinutes === 1 ? '1 minute ago' : `${diffInMinutes} minutes ago`;
    }

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
      return diffInHours === 1 ? '1 hour ago' : `${diffInHours} hours ago`;
    }

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) {
      return diffInDays === 1 ? '1 day ago' : `${diffInDays} days ago`;
    }

    const diffInWeeks = Math.floor(diffInDays / 7);
    if (diffInWeeks < 4) {
      return diffInWeeks === 1 ? '1 week ago' : `${diffInWeeks} weeks ago`;
    }

    const diffInMonths = Math.floor(diffInDays / 30);
    if (diffInMonths < 12) {
      return diffInMonths === 1 ? '1 month ago' : `${diffInMonths} months ago`;
    }

    const diffInYears = Math.floor(diffInDays / 365);
    return diffInYears === 1 ? '1 year ago' : `${diffInYears} years ago`;
  }

  /**
   * Add days to a date
   * @param {Date|string} date - Base date
   * @param {number} days - Number of days to add
   * @returns {Date} New date with days added
   */
  static addDays(date, days) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  }

  /**
   * Add hours to a date
   * @param {Date|string} date - Base date
   * @param {number} hours - Number of hours to add
   * @returns {Date} New date with hours added
   */
  static addHours(date, hours) {
    const d = new Date(date);
    d.setHours(d.getHours() + hours);
    return d;
  }

  /**
   * Add minutes to a date
   * @param {Date|string} date - Base date
   * @param {number} minutes - Number of minutes to add
   * @returns {Date} New date with minutes added
   */
  static addMinutes(date, minutes) {
    const d = new Date(date);
    d.setMinutes(d.getMinutes() + minutes);
    return d;
  }

  /**
   * Check if date is in the past
   * @param {Date|string} date - Date to check
   * @returns {boolean} True if date is in the past
   */
  static isPast(date) {
    return new Date(date) < new Date();
  }

  /**
   * Check if date is in the future
   * @param {Date|string} date - Date to check
   * @returns {boolean} True if date is in the future
   */
  static isFuture(date) {
    return new Date(date) > new Date();
  }

  /**
   * Check if date is today
   * @param {Date|string} date - Date to check
   * @returns {boolean} True if date is today
   */
  static isToday(date) {
    const d = new Date(date);
    const today = new Date();
    return d.toDateString() === today.toDateString();
  }

  /**
   * Check if date is yesterday
   * @param {Date|string} date - Date to check
   * @returns {boolean} True if date is yesterday
   */
  static isYesterday(date) {
    const d = new Date(date);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return d.toDateString() === yesterday.toDateString();
  }

  /**
   * Get start of day
   * @param {Date|string} date - Date to get start of day for
   * @returns {Date} Start of day
   */
  static startOfDay(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  /**
   * Get end of day
   * @param {Date|string} date - Date to get end of day for
   * @returns {Date} End of day
   */
  static endOfDay(date) {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  /**
   * Format date for database storage (UTC)
   * @param {Date|string} date - Date to format
   * @returns {string} UTC formatted date for database
   */
  static toDatabaseFormat(date) {
    return new Date(date).toISOString().slice(0, 19).replace('T', ' ');
  }

  /**
   * Parse date from database format
   * @param {string} dateString - Date string from database
   * @returns {Date} Parsed date
   */
  static fromDatabaseFormat(dateString) {
    return new Date(dateString + 'Z');
  }

  /**
   * Get business days between two dates (excluding weekends)
   * @param {Date|string} startDate - Start date
   * @param {Date|string} endDate - End date
   * @returns {number} Number of business days
   */
  static getBusinessDays(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    let businessDays = 0;

    const currentDate = new Date(start);
    while (currentDate <= end) {
      const dayOfWeek = currentDate.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday (0) or Saturday (6)
        businessDays++;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return businessDays;
  }

  /**
   * Check if date falls within a range
   * @param {Date|string} date - Date to check
   * @param {Date|string} startDate - Range start date
   * @param {Date|string} endDate - Range end date
   * @returns {boolean} True if date is within range
   */
  static isWithinRange(date, startDate, endDate) {
    const d = new Date(date);
    const start = new Date(startDate);
    const end = new Date(endDate);
    return d >= start && d <= end;
  }
}

module.exports = DateUtil;
