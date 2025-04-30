import mongoose from 'mongoose';
import { Survey_Question } from './Survey_Question';

const responseSchema = new mongoose.Schema({
  surveyId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Survey', 
    required: true 
  },
  questionId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Survey_Question', 
    required: true 
  },
  answer: { 
    type: mongoose.Schema.Types.Mixed, 
    required: true 
  },
  // LTI user information
  ltiUserId: { 
    type: String, 
    required: true 
  },
  ltiContextId: { 
    type: String, 
    required: true 
  },
  ltiRoles: [String]
}, {
  timestamps: true
});

// Create a compound index to prevent duplicate responses
responseSchema.index({ surveyId: 1, questionId: 1, ltiUserId: 1 }, { unique: true });

// Add pre-save hook to handle reverse scoring
responseSchema.pre('save', async function(next) {
  try {
    // Find the question to check if it's reverse scored
    const question = await Survey_Question.findById(this.questionId);
    
    if (question && question.isReverseScored) {
      // Reverse score the answer (assuming 7-point scale)
      // 1 becomes 7, 2 becomes 6, etc.
      this.answer = 8 - this.answer;
    }
    
    next();
  } catch (error: any) {
    next(error as mongoose.CallbackError);
  }
});

export const Survey_Response = mongoose.model('Survey_Response', responseSchema); 