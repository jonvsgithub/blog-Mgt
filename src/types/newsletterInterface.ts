export interface NewsletterSubscriptionInterface {
  id?: number;
  email: string;
  isActive: boolean;
  subscribedAt: Date;
  unsubscribedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface NewsletterSubscriptionRequest {
  email: string;
}

export interface NewsletterUnsubscribeRequest {
  email: string;
}

export interface EmailNotificationData {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface NewBlogNotificationData {
  blogTitle: string;
  blogSlug: string;
  authorName: string;
  blogExcerpt: string;
  subscribers: string[];
} 