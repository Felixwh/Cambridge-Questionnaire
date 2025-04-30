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

// CORS configuration
const corsOptions = {
  origin: ['https://cambridge-questionnaire-frontend.vercel.app', 'http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

// Routes
app.use('/api', questionnaireRoutes);
app.use('/lti', ltiRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Connect to MongoDB
connectDB().catch(err => {
  console.error('Failed to connect to MongoDB:', err);
});

// Export the Express app for Vercel
module.exports = app;