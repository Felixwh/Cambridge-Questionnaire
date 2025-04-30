import express from 'express';
import cors from 'cors';
import questionnaireRoutes from './routes/questionnaireRoutes';
import ltiRoutes from './routes/ltiRoutes';
import { connectDB } from './db/connection';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from the hidden .env file
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
connectDB();

// Routes
app.use('/api', questionnaireRoutes);
app.use('/lti', ltiRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});