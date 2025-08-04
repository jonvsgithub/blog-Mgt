import { UserModal, User } from "./User";
import { BlogModel, Blog } from "./Blog";
import { CommentModel, Comment } from "./Comment";
import { LikeModel, Like } from "./Like";
import { NewsletterSubscriptionModel, NewsletterSubscription } from "./NewsletterSubscription";
import { Sequelize } from "sequelize";

interface Modals {
    User: typeof User
    Blog: typeof Blog
    Comment: typeof Comment
    Like: typeof Like
    NewsletterSubscription: typeof NewsletterSubscription
}

export const AllModal = (sequelize: Sequelize): Modals => {
    return {
        User: UserModal(sequelize),
        Blog: BlogModel(sequelize),
        Comment: CommentModel(sequelize),
        Like: LikeModel(sequelize),
        NewsletterSubscription: NewsletterSubscriptionModel(sequelize)
    }
}

// Export individual models for direct import
export { User, Blog, Comment, Like };
export { NewsletterSubscription } from "./NewsletterSubscription";