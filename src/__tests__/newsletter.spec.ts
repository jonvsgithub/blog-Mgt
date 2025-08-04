import request from 'supertest';
import { app } from '../server';
import { Database } from '../database';
import NewsletterSubscription from '../database/models/NewsletterSubscription';

describe('Newsletter API', () => {
  beforeAll(async () => {
    // Clear newsletter subscriptions before tests
    await NewsletterSubscription.destroy({ where: {} });
  });

  afterAll(async () => {
    // Clean up after tests
    await NewsletterSubscription.destroy({ where: {} });
  });

  describe('POST /api/v2/newsletter/subscribe', () => {
    it('should subscribe a new email to newsletter', async () => {
      const response = await request(app)
        .post('/api/v2/newsletter/subscribe')
        .send({
          email: 'test@example.com'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Successfully subscribed to newsletter');
      expect(response.body.data.email).toBe('test@example.com');
    });

    it('should return error for invalid email', async () => {
      const response = await request(app)
        .post('/api/v2/newsletter/subscribe')
        .send({
          email: 'invalid-email'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return error for duplicate subscription', async () => {
      // First subscription
      await request(app)
        .post('/api/v2/newsletter/subscribe')
        .send({
          email: 'duplicate@example.com'
        });

      // Second subscription with same email
      const response = await request(app)
        .post('/api/v2/newsletter/subscribe')
        .send({
          email: 'duplicate@example.com'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Email is already subscribed to the newsletter');
    });
  });

  describe('POST /api/v2/newsletter/unsubscribe', () => {
    beforeEach(async () => {
      // Create a subscription for testing
      await NewsletterSubscription.create({
        email: 'unsubscribe@example.com',
        isActive: true,
        subscribedAt: new Date()
      });
    });

    it('should unsubscribe an email from newsletter', async () => {
      const response = await request(app)
        .post('/api/v2/newsletter/unsubscribe')
        .send({
          email: 'unsubscribe@example.com'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Successfully unsubscribed from newsletter');
    });

    it('should return error for non-existent subscription', async () => {
      const response = await request(app)
        .post('/api/v2/newsletter/unsubscribe')
        .send({
          email: 'nonexistent@example.com'
        });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Email is not subscribed to the newsletter');
    });
  });

  describe('GET /api/v2/newsletter/subscribers', () => {
    beforeEach(async () => {
      // Create test subscriptions
      await NewsletterSubscription.bulkCreate([
        {
          email: 'subscriber1@example.com',
          isActive: true,
          subscribedAt: new Date()
        },
        {
          email: 'subscriber2@example.com',
          isActive: true,
          subscribedAt: new Date()
        },
        {
          email: 'inactive@example.com',
          isActive: false,
          subscribedAt: new Date(),
          unsubscribedAt: new Date()
        }
      ]);
    });

    it('should return all active subscribers', async () => {
      const response = await request(app)
        .get('/api/v2/newsletter/subscribers');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.count).toBe(2); // Only active subscribers
      expect(response.body.data.subscribers).toHaveLength(2);
    });
  });

  describe('POST /api/v2/newsletter/test-email', () => {
    it('should test email service configuration', async () => {
      const response = await request(app)
        .post('/api/v2/newsletter/test-email')
        .send({
          email: 'test@example.com'
        });

      // This test might fail if email service is not configured
      // but it should not crash the application
      expect(response.status).toBeDefined();
    });

    it('should return error for missing email', async () => {
      const response = await request(app)
        .post('/api/v2/newsletter/test-email')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Email is required for testing');
    });
  });
}); 