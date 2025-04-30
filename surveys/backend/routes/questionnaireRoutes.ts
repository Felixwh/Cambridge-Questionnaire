import express, { Request, Response, Router, RequestHandler } from 'express'; // Import NextFunction
import mongoose from 'mongoose';
import { Survey } from '../models/Survey';
import { Survey_Question } from '../models/Survey_Question';

const router: Router = express.Router();

// --- Survey Routes ---


// POST /api/surveys - Create a new survey
router.post('/surveys', async (req: Request, res: Response) => {
  try {
    // TODO: Add validation for request body (req.body)
    const { name, description, instructions } = req.body;
    const newSurvey = new Survey({ name, description, instructions });
    await newSurvey.save();
    res.status(201).json(newSurvey);
  } catch (error) {
    console.error("Error creating survey:", error);
    // TODO: Add more specific error handling (e.g., duplicate name)
    res.status(500).json({ message: 'Error creating survey', error });
  }
});

// PUT /api/surveys/:id - Update a survey
const updateSurveyHandler: RequestHandler<{ id: string }> = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, instructions } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ message: 'Invalid survey ID format' });
      return;
    }

    const updatedSurvey = await Survey.findByIdAndUpdate(
      id,
      { name, description, instructions },
      { new: true, runValidators: true }
    );

    if (!updatedSurvey) {
      res.status(404).json({ message: 'Survey not found' });
      return;
    }

    res.status(200).json(updatedSurvey);
  } catch (error) {
    console.error("Error updating survey:", error);
    res.status(500).json({ message: 'Error updating survey', error });
  }
};

router.put('/surveys/:id', updateSurveyHandler);

// GET /api/surveys - Get all surveys
router.get('/surveys', async (req: Request, res: Response) => {
    try {
        const surveys = await Survey.find();
        res.status(200).json(surveys);
    } catch (error) {
        console.error("Error fetching surveys:", error);
        res.status(500).json({ message: 'Error fetching surveys', error });
    }
});

// --- Question Routes ---

// POST /api/questions - Create a new question
router.post('/questions', async (req: Request, res: Response) => {
  try {
    // TODO: Add validation for request body (req.body)
    // Expecting { text, type?, description?, isReverseScored?, questionnaire: questionnaireId }
    const newQuestion = new Survey_Question(req.body);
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

    const questions = await Survey_Question.find({ questionnaire: questionnaireId });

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

// GET /api/surveys/:surveyId/questions
router.get('/surveys/:surveyId/questions', async (req: Request, res: Response) => {
  try {
    const { surveyId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(surveyId)) {
      res.status(400).json({ message: 'Invalid survey ID format' });
      return;
    }

    const questions = await Survey_Question.find({ surveyId });
    res.status(200).json(questions);
  } catch (error) {
    console.error("Error fetching questions:", error);
    res.status(500).json({ message: 'Error fetching questions', error });
  }
});

export default router; // Export the router