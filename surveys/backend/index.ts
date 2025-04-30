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


// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
connectDB();

// Routes
app.use('/api', questionnaireRoutes);
app.use('/lti', ltiRoutes);

// Export the Express app for Vercel
export default app;