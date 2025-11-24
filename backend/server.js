import dotenv from 'dotenv';
import connectDB from './src/config/database.js';
import app from './src/app.js';

dotenv.config();

const PORT = process.env.PORT || 8000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✅ Server is running on port: ${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  })
  .catch((err) => {
    console.error('❌ Database Connection Failed:', err);
    process.exit(1);
  });