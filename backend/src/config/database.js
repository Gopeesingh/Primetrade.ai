import mongoose from 'mongoose';
import { DB_NAME } from '../constants/index.js';

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(
      `${process.env.MONGODB_URI}/${DB_NAME}`,
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );

    console.log(`\n✅ MongoDB Connected Successfully`);
    console.log(`📍 DB Host: ${connection.connection.host}`);
    console.log(`📚 DB Name: ${connection.connection.name}`);

    return connection;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

export default connectDB;