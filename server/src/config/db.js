const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log(`⚠️ Local MongoDB connection failed (${error.message}). Starting in-memory MongoDB database...`);
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      const conn = await mongoose.connect(mongoUri);
      console.log(`🚀 In-Memory MongoDB Connected: ${conn.connection.host}`);
    } catch (memErr) {
      console.error(`❌ MongoDB Error: ${memErr.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;