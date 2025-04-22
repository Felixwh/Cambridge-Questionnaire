import dotenv from 'dotenv';

dotenv.config(); // Load environment variables from .env file

// Now import modules that might use environment variables
import express, { Request, Response } from 'express';
import cors from 'cors'; // Import cors
import connectDB from './db/connection';
import questionnaireRoutes from './routes/questionnaireRoutes'; // Import the router

// Connect to Database
connectDB();

// Create an Express application
const app = express();
const port = process.env.PORT || 3001; // Use environment variable or default to 3001

// Enable CORS for all origins (for development)
// You might want to restrict this in production
app.use(cors()); // Use cors middleware

// Add middleware to parse JSON request bodies
app.use(express.json()); // <-- Add this line

// Mount the questionnaire routes under the /api path
app.use('/api', questionnaireRoutes); // <-- Add this line

// Define a simple API route (can be kept or removed if questionnaireRoutes covers it)
app.get('/api/hello', (req: Request, res: Response) => {
  res.json({ message: 'Hello from the Backend!' }); // Send JSON response
});

// Existing root route (optional, can be kept or removed)
app.get('/', (req: Request, res: Response) => {
  res.send('Hello World from Express Server!');
});

// Start the server
app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});