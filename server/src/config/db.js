import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

export async function connectDB(uri = env.MONGODB_URI) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    autoIndex: env.NODE_ENV !== 'production'
  });
  logger.info('MongoDB connected', { db: mongoose.connection.name });
  return mongoose.connection;
}
