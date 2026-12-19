import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the configured MONGODB_URI environment variable.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri === 'your_mongodb_connection_string') {
    throw new Error(
      'MONGODB_URI is not configured. Please set a valid MongoDB connection string in server/.env.'
    );
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

export default connectDB;
