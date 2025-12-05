const nodemailer = require('nodemailer');
const config = require('../config/env');

class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransporter({
            host: config.email.host,
            port: config.email.port,
            secure: config.email.port === 465,
            auth: {
                user: config.email.user,
                pass: config.email.password
            }
        });
    }

    /**
     * Send email verification
     * @param {string} email - Recipient email
     * @param {string} name - User name
     * @param {string} token - Verification token
     */
    async sendVerificationEmail(email, name, token) {
        const verificationUrl = `${config.frontendUrl}/verify-email?token=${token}`;

        const mailOptions = {
            from: `"Instant Approval Processes" <${config.email.from}>`,
            to: email,
            subject: 'Verify Your Email - Instant Approval Processes',
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">Instant Approval Processes</h1>
            <p style="color: white; margin: 10px 0 0 0;">Building Plan Approval System</p>
          </div>
          <div style="padding: 30px; background-color: #f9fafb;">
            <h2 style="color: #333;">Hello ${name},</h2>
            <p style="color: #666; line-height: 1.6;">
              Thank you for registering with Instant Approval Processes. Please verify your email address to activate your account.
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${verificationUrl}" style="background-color: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Verify Email
              </a>
            </div>
            <p style="color: #666; font-size: 14px;">
              If the button doesn't work, copy and paste this link into your browser:<br>
              <a href="${verificationUrl}" style="color: #667eea;">${verificationUrl}</a>
            </p>
            <p style="color: #666; font-size: 14px; margin-top: 30px;">
              If you didn't create this account, please ignore this email.
            </p>
          </div>
          <div style="background-color: #e5e7eb; padding: 20px; text-align: center; font-size: 12px; color: #666;">
            <p>Developers: Kelvin Karani & Margaret Waithera</p>
            <p>Contact: ${config.contact.phone}</p>
          </div>
        </div>
      `
        };

        try {
            await this.transporter.sendMail(mailOptions);
            return { success: true };
        } catch (error) {
            console.error('Email sending failed:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Send project status update notification
     * @param {string} email - Recipient email
     * @param {string} name - User name
     * @param {Object} project - Project details
     */
    async sendProjectStatusUpdate(email, name, project) {
        const statusColors = {
            approved: '#10b981',
            rejected: '#ef4444',
            under_review: '#f59e0b',
            revision_required: '#f59e0b'
        };

        const mailOptions = {
            from: `"Instant Approval Processes" <${config.email.from}>`,
            to: email,
            subject: `Project Status Update: ${project.title}`,
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">Project Status Update</h1>
          </div>
          <div style="padding: 30px; background-color: #f9fafb;">
            <h2 style="color: #333;">Hello ${name},</h2>
            <p style="color: #666; line-height: 1.6;">
              Your project status has been updated:
            </p>
            <div style="background-color: white; border-left: 4px solid ${statusColors[project.status] || '#667eea'}; padding: 20px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #333;">${project.title}</h3>
              <p style="color: #666; margin: 10px 0;">
                <strong>Status:</strong> <span style="color: ${statusColors[project.status]};">${project.status.replace('_', ' ').toUpperCase()}</span>
              </p>
              ${project.reviewComments ? `<p style="color: #666;"><strong>Comments:</strong> ${project.reviewComments}</p>` : ''}
            </div>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${config.frontendUrl}/projects/${project._id}" style="background-color: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                View Project
              </a>
            </div>
          </div>
          <div style="background-color: #e5e7eb; padding: 20px; text-align: center; font-size: 12px; color: #666;">
            <p>Developers: Kelvin Karani & Margaret Waithera</p>
            <p>Contact: ${config.contact.phone}</p>
          </div>
        </div>
      `
        };

        try {
            await this.transporter.sendMail(mailOptions);
            return { success: true };
        } catch (error) {
            console.error('Email sending failed:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Send approval certificate
     * @param {string} email - Recipient email
     * @param {string} name - User name
     * @param {Object} approval - Approval details
     */
    async sendApprovalCertificate(email, name, approval) {
        const mailOptions = {
            from: `"Instant Approval Processes" <${config.email.from}>`,
            to: email,
            subject: `Project Approved - Certificate ${approval.approvalNumber}`,
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">🎉 Project Approved!</h1>
          </div>
          <div style="padding: 30px; background-color: #f9fafb;">
            <h2 style="color: #333;">Congratulations ${name}!</h2>
            <p style="color: #666; line-height: 1.6;">
              Your building plan has been approved. Your approval certificate is ready.
            </p>
            <div style="background-color: white; border: 2px solid #10b981; border-radius: 10px; padding: 30px; margin: 20px 0; text-align: center;">
              <h3 style="color: #10b981; margin-top: 0;">Approval Number</h3>
              <p style="font-size: 24px; font-weight: bold; color: #333; margin: 10px 0;">${approval.approvalNumber}</p>
              <p style="color: #666; margin: 10px 0;">Approved on: ${new Date(approval.approvedAt).toLocaleDateString()}</p>
            </div>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${config.frontendUrl}/approvals/${approval._id}/certificate" style="background-color: #10b981; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Download Certificate
              </a>
            </div>
          </div>
          <div style="background-color: #e5e7eb; padding: 20px; text-align: center; font-size: 12px; color: #666;">
            <p>Developers: Kelvin Karani & Margaret Waithera</p>
            <p>Contact: ${config.contact.phone}</p>
          </div>
        </div>
      `
        };

        try {
            await this.transporter.sendMail(mailOptions);
            return { success: true };
        } catch (error) {
            console.error('Email sending failed:', error);
            return { success: false, error: error.message };
        }
    }
}

module.exports = new EmailService();
