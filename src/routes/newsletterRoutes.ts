import { Router } from 'express';
import newsletterController from '../controller/newsletterController';
import { ValidationMiddleware } from '../middleware/validationMiddleware';
import { subscribeNewsletterSchema, unsubscribeNewsletterSchema } from '../schemas/newsletterSchema';

const router = Router();

// Subscribe to newsletter
router.post('/subscribe', 
  ValidationMiddleware({ type: 'body', schema: subscribeNewsletterSchema, refType: 'joi' }), 
  newsletterController.subscribe
);

// Unsubscribe from newsletter
router.post('/unsubscribe', 
  ValidationMiddleware({ type: 'body', schema: unsubscribeNewsletterSchema, refType: 'joi' }), 
  newsletterController.unsubscribe
);

// Get all subscribers (admin only)
router.get('/subscribers', newsletterController.getSubscribers);

// Test email service
router.post('/test-email', newsletterController.testEmailService);

export default router; 