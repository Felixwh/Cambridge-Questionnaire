import express, { Request, Response, Router, RequestHandler } from 'express'; // Import NextFunction
import mongoose from 'mongoose';
import Questionnaire from '../models/Questionnaire';
import Question from '../models/Question';

const router: Router = express.Router();

// --- Questionnaire Routes ---

// POST /api/questionnaires - Create a new questionnaire
router.post('/questionnaires', async (req: Request, res: Response) => {
  try {
    // TODO: Add validation for request body (req.body)
    const { name, description } = req.body;
    const newQuestionnaire = new Questionnaire({ name, description });
    await newQuestionnaire.save();
    res.status(201).json(newQuestionnaire);
  } catch (error) {
    console.error("Error creating questionnaire:", error);
    // TODO: Add more specific error handling (e.g., duplicate name)
    res.status(500).json({ message: 'Error creating questionnaire', error });
  }
});

// GET /api/questionnaires - Get all questionnaires (optional, for listing)
router.get('/questionnaires', async (req: Request, res: Response) => {
    try {
        const questionnaires = await Questionnaire.find();
        res.status(200).json(questionnaires);
    } catch (error) {
        console.error("Error fetching questionnaires:", error);
        res.status(500).json({ message: 'Error fetching questionnaires', error });
    }
});


// --- Question Routes ---

// POST /api/questions - Create a new question
router.post('/questions', async (req: Request, res: Response) => {
  try {
    // TODO: Add validation for request body (req.body)
    // Expecting { text, type?, description?, isReverseScored?, questionnaire: questionnaireId }
    const newQuestion = new Question(req.body);
    await newQuestion.save();
    res.status(201).json(newQuestion);
  } catch (error) {
    console.error("Error creating question:", error);
    // TODO: Add more specific error handling (e.g., validation errors)
    res.status(500).json({ message: 'Error creating question', error });
  }
});

// Define the handler function separately with explicit typing
const getQuestionsForQuestionnaireHandler: RequestHandler<{ questionnaireId: string }> = async (req, res) => { // Removed 'next' as it wasn't used
  try {
    const { questionnaireId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(questionnaireId)) {
      // Send the response
      res.status(400).json({ message: 'Invalid questionnaire ID format' });
      // Exit the function *after* sending response
      return;
    }

    const questions = await Question.find({ questionnaire: questionnaireId });

    // Send the response - DO NOT return res.status(...).json(...)
    res.status(200).json(questions);
    // No return needed here, function implicitly returns Promise<void>

  } catch (error) {
    console.error("Error fetching questions:", error);
    if (!res.headersSent) {
        // Send the response
        res.status(500).json({ message: 'Error fetching questions' });
        // Exit the function *after* sending response
        return;
    }
    console.error("Headers already sent, could not send error response.");
  }
  // No final return statement needed
};

// GET /api/questionnaires/:questionnaireId/questions
router.get('/questionnaires/:questionnaireId/questions', getQuestionsForQuestionnaireHandler);


export default router; // Export the router