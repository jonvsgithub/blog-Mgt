import { Model, DataTypes, Sequelize } from 'sequelize';

interface NewsletterSubscriptionAttributes {
  id?: number;
  email: string;
  isActive: boolean;
  subscribedAt: Date;
  unsubscribedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface NewsletterSubscriptionCreationAttributes extends Omit<NewsletterSubscriptionAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class NewsletterSubscription extends Model<NewsletterSubscriptionAttributes, NewsletterSubscriptionCreationAttributes> {
  public id!: number;
  public email!: string;
  public isActive!: boolean;
  public subscribedAt!: Date;
  public unsubscribedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const NewsletterSubscriptionModel = (sequelize: Sequelize) => {
  NewsletterSubscription.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      subscribedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      unsubscribedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      tableName: 'NewsletterSubscriptions',
      timestamps: true,
    }
  );

  return NewsletterSubscription;
};

export { NewsletterSubscription };
export default NewsletterSubscription; 