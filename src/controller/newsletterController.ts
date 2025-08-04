import { Request, Response } from 'express';
import { Database } from '../database';
import { NewsletterSubscriptionRequest, NewsletterUnsubscribeRequest } from '../types/newsletterInterface';
import emailService from '../utils/emailService';
import { redis } from '../utils/redis';

class NewsletterController {
  // Subscribe to newsletter
  async subscribe(req: Request, res: Response) {
    try {
      const { email }: NewsletterSubscriptionRequest = req.body;

      // Check if already subscribed
      const existingSubscription = await Database.NewsletterSubscription.findOne({
        where: { email, isActive: true }
      });

      if (existingSubscription) {
        return res.status(400).json({
          success: false,
          message: 'Email is already subscribed to the newsletter'
        });
      }

      // Create new subscription
      const subscription = await Database.NewsletterSubscription.create({
        email,
        isActive: true,
        subscribedAt: new Date()
      });

      // Send welcome email
      await emailService.sendWelcomeEmail(email);

      // Cache subscriber for quick access
      await redis.setEx(`newsletter:${email}`, 24 * 60 * 60, 'subscribed');

      return res.status(201).json({
        success: true,
        message: 'Successfully subscribed to newsletter',
        data: {
          email: subscription.email,
          subscribedAt: subscription.subscribedAt
        }
      });

    } catch (error: any) {
      console.error('Newsletter subscription error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to subscribe to newsletter',
        error: error.message
      });
    }
  }

  // Unsubscribe from newsletter
  async unsubscribe(req: Request, res: Response) {
    try {
      const { email }: NewsletterUnsubscribeRequest = req.body;

      // Find and update subscription
      const subscription = await Database.NewsletterSubscription.findOne({
        where: { email, isActive: true }
      });

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message: 'Email is not subscribed to the newsletter'
        });
      }

      // Update subscription status
      await subscription.update({
        isActive: false,
        unsubscribedAt: new Date()
      });

      // Remove from cache
      await redis.del(`newsletter:${email}`);

      return res.status(200).json({
        success: true,
        message: 'Successfully unsubscribed from newsletter',
        data: {
          email: subscription.email,
          unsubscribedAt: subscription.unsubscribedAt
        }
      });

    } catch (error: any) {
      console.error('Newsletter unsubscription error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to unsubscribe from newsletter',
        error: error.message
      });
    }
  }

  // Get all active subscribers
  async getSubscribers(req: Request, res: Response) {
    try {
      const subscribers = await Database.NewsletterSubscription.findAll({
        where: { isActive: true },
        attributes: ['id', 'email', 'subscribedAt'],
        order: [['subscribedAt', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        message: 'Subscribers retrieved successfully',
        data: {
          count: subscribers.length,
          subscribers
        }
      });

    } catch (error: any) {
      console.error('Get subscribers error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve subscribers',
        error: error.message
      });
    }
  }

  // Send notification to all subscribers (for new blog posts)
  async sendNotificationToSubscribers(blogData: any) {
    try {
      // Get all active subscribers
      const subscribers = await Database.NewsletterSubscription.findAll({
        where: { isActive: true },
        attributes: ['email']
      });

      if (subscribers.length === 0) {
        console.log('No active subscribers to notify');
        return;
      }

      // Send notifications to all subscribers
      const notificationPromises = subscribers.map((subscriber: any) =>
        emailService.sendNewBlogNotification(subscriber.email, blogData)
      );

      const results = await Promise.allSettled(notificationPromises);
      
      const successful = results.filter((result: any) => 
        result.status === 'fulfilled' && result.value === true
      ).length;

      const failed = results.length - successful;

      console.log(`Newsletter notification sent: ${successful} successful, ${failed} failed`);

      return {
        total: subscribers.length,
        successful,
        failed
      };

    } catch (error: any) {
      console.error('Send notification to subscribers error:', error);
      throw error;
    }
  }

  // Test email service
  async testEmailService(req: Request, res: Response) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required for testing'
        });
      }

      const isConnected = await emailService.testConnection();
      
      if (!isConnected) {
        return res.status(500).json({
          success: false,
          message: 'Email service is not properly configured'
        });
      }

      // Send test email
      const success = await emailService.sendWelcomeEmail(email);

      if (success) {
        return res.status(200).json({
          success: true,
          message: 'Test email sent successfully'
        });
      } else {
        return res.status(500).json({
          success: false,
          message: 'Failed to send test email'
        });
      }

    } catch (error: any) {
      console.error('Test email service error:', error);
      return res.status(500).json({
        success: false,
        message: 'Email service test failed',
        error: error.message
      });
    }
  }
}

export default new NewsletterController(); 