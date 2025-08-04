import nodemailer from 'nodemailer';
import handlebars from 'handlebars';
import { EmailNotificationData } from '../types/newsletterInterface';

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  // Welcome email template
  private getWelcomeEmailTemplate(): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Welcome to Our Newsletter</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to Our Newsletter!</h1>
          </div>
          <div class="content">
            <h2>Hello!</h2>
            <p>Thank you for subscribing to our newsletter! You're now part of our community and will receive updates about:</p>
            <ul>
              <li>📝 New blog posts and articles</li>
              <li>💡 Tips and insights</li>
              <li>🚀 Latest features and updates</li>
              <li>🎯 Exclusive content and offers</li>
            </ul>
            <p>We're excited to share valuable content with you!</p>
            <p>Best regards,<br>The BlogM Team</p>
          </div>
          <div class="footer">
            <p>If you wish to unsubscribe, please click <a href="{{unsubscribeUrl}}">here</a></p>
            <p>&copy; 2024 BlogM. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  // New blog notification template
  private getNewBlogEmailTemplate(): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>New Blog Post: {{blogTitle}}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #2196F3; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .blog-preview { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #2196F3; }
          .cta-button { display: inline-block; background-color: #2196F3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📝 New Blog Post Available!</h1>
          </div>
          <div class="content">
            <h2>{{blogTitle}}</h2>
            <p><strong>By:</strong> {{authorName}}</p>
            <div class="blog-preview">
              <p>{{blogExcerpt}}</p>
            </div>
            <a href="{{blogUrl}}" class="cta-button">Read Full Article</a>
            <p>Stay tuned for more great content!</p>
          </div>
          <div class="footer">
            <p>If you wish to unsubscribe, please click <a href="{{unsubscribeUrl}}">here</a></p>
            <p>&copy; 2024 BlogM. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  // Send welcome email
  async sendWelcomeEmail(email: string): Promise<boolean> {
    try {
      const template = handlebars.compile(this.getWelcomeEmailTemplate());
      const unsubscribeUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/unsubscribe?email=${encodeURIComponent(email)}`;
      
      const html = template({
        unsubscribeUrl
      });

      const mailOptions: EmailNotificationData = {
        to: email,
        subject: 'Welcome to Our Newsletter! 🎉',
        html,
        text: `Welcome to our newsletter! You're now subscribed and will receive updates about new blog posts and content.`
      };

      await this.sendEmail(mailOptions);
      return true;
    } catch (error) {
      console.error('Error sending welcome email:', error);
      return false;
    }
  }

  // Send new blog notification
  async sendNewBlogNotification(email: string, blogData: any): Promise<boolean> {
    try {
      const template = handlebars.compile(this.getNewBlogEmailTemplate());
      const blogUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/blog/${blogData.slug}`;
      const unsubscribeUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/unsubscribe?email=${encodeURIComponent(email)}`;
      
      const html = template({
        blogTitle: blogData.title,
        authorName: blogData.authorName,
        blogExcerpt: blogData.excerpt || blogData.content.substring(0, 150) + '...',
        blogUrl,
        unsubscribeUrl
      });

      const mailOptions: EmailNotificationData = {
        to: email,
        subject: `New Blog Post: ${blogData.title}`,
        html,
        text: `New blog post: ${blogData.title} by ${blogData.authorName}. Read more at: ${blogUrl}`
      };

      await this.sendEmail(mailOptions);
      return true;
    } catch (error) {
      console.error('Error sending new blog notification:', error);
      return false;
    }
  }

  // Generic email sender
  private async sendEmail(mailOptions: EmailNotificationData): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_USER,
        to: mailOptions.to,
        subject: mailOptions.subject,
        html: mailOptions.html,
        text: mailOptions.text
      });
      console.log(`Email sent successfully to ${mailOptions.to}`);
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }

  // Test email configuration
  async testConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      console.log('Email service is ready');
      return true;
    } catch (error) {
      console.error('Email service connection failed:', error);
      return false;
    }
  }
}

export default new EmailService(); 