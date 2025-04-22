import mongoose from 'mongoose';

// Use the environment variable loaded by dotenv
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI is not defined in your environment variables.');
  process.exit(1); // Exit if the URI is not set
}

const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI); // Use the variable directly
    console.log('MongoDB connected successfully.');

    // Optional: Log connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected.');
    });

  } catch (error) {
    console.error('MongoDB connection failed:', error);
    // Exit process with failure
    process.exit(1);
  }
};

export default connectDB;