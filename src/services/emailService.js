const nodemailer = require('nodemailer');
const emailConfig = require('../config/email');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: emailConfig.host,
      port: emailConfig.port,
      secure: emailConfig.secure,
      auth: emailConfig.auth
    });
  }

  // Send verification email
  async sendVerificationEmail(to, token) {
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email?token=${token}`;

    const mailOptions = {
      from: emailConfig.from,
      to,
      subject: 'Verify Your Email - LMS',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome to Learning Management System</h2>
          <p>Please verify your email address by clicking the link below:</p>
          <a href="${verificationUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0;">Verify Email</a>
          <p>If the button doesn't work, copy and paste this link into your browser:</p>
          <p>${verificationUrl}</p>
          <p>This link will expire in 24 hours.</p>
          <p>If you didn't create an account, please ignore this email.</p>
        </div>
      `
    };

    await this.transporter.sendMail(mailOptions);
  }

  // Send password reset email
  async sendPasswordResetEmail(to, token) {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}`;

    const mailOptions = {
      from: emailConfig.from,
      to,
      subject: 'Password Reset - LMS',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Password Reset Request</h2>
          <p>You requested a password reset for your LMS account.</p>
          <p>Click the link below to reset your password:</p>
          <a href="${resetUrl}" style="background-color: #dc3545; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0;">Reset Password</a>
          <p>If the button doesn't work, copy and paste this link into your browser:</p>
          <p>${resetUrl}</p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
        </div>
      `
    };

    await this.transporter.sendMail(mailOptions);
  }

  // Send enrollment confirmation
  async sendEnrollmentConfirmation(to, courseTitle, studentName) {
    const mailOptions = {
      from: emailConfig.from,
      to,
      subject: 'Enrollment Confirmation - LMS',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Enrollment Confirmation</h2>
          <p>Dear ${studentName},</p>
          <p>You have successfully enrolled in the course: <strong>${courseTitle}</strong></p>
          <p>You can now access the course materials and start learning.</p>
          <p>Happy learning!</p>
          <br>
          <p>Best regards,<br>LMS Team</p>
        </div>
      `
    };

    await this.transporter.sendMail(mailOptions);
  }

  // Send course completion certificate
  async sendCertificateEmail(to, courseTitle, studentName, certificateUrl) {
    const mailOptions = {
      from: emailConfig.from,
      to,
      subject: 'Course Completion Certificate - LMS',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Congratulations!</h2>
          <p>Dear ${studentName},</p>
          <p>You have successfully completed the course: <strong>${courseTitle}</strong></p>
          <p>Download your certificate:</p>
          <a href="${certificateUrl}" style="background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0;">Download Certificate</a>
          <br>
          <p>Best regards,<br>LMS Team</p>
        </div>
      `
    };

    await this.transporter.sendMail(mailOptions);
  }

  // Send assignment notification
  async sendAssignmentNotification(to, courseTitle, assignmentTitle, dueDate) {
    const mailOptions = {
      from: emailConfig.from,
      to,
      subject: 'New Assignment - LMS',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>New Assignment</h2>
          <p>You have a new assignment in <strong>${courseTitle}</strong>:</p>
          <p><strong>${assignmentTitle}</strong></p>
          <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString()}</p>
          <p>Please submit your assignment before the due date.</p>
          <br>
          <p>Best regards,<br>LMS Team</p>
        </div>
      `
    };

    await this.transporter.sendMail(mailOptions);
  }

  // Send quiz notification
  async sendQuizNotification(to, courseTitle, quizTitle, availableUntil) {
    const mailOptions = {
      from: emailConfig.from,
      to,
      subject: 'New Quiz Available - LMS',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>New Quiz Available</h2>
          <p>A new quiz is available in <strong>${courseTitle}</strong>:</p>
          <p><strong>${quizTitle}</strong></p>
          <p><strong>Available Until:</strong> ${new Date(availableUntil).toLocaleDateString()}</p>
          <p>Take the quiz before it expires.</p>
          <br>
          <p>Best regards,<br>LMS Team</p>
        </div>
      `
    };

    await this.transporter.sendMail(mailOptions);
  }

  // Test email connection
  async testConnection() {
    try {
      await this.transporter.verify();
      return { success: true, message: 'Email service is working' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}

module.exports = new EmailService();
