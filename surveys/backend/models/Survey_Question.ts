import mongoose from 'mongoose';
// No need to import Questionnaire model here for schema definition, only for type usage if needed elsewhere

// Define possible question types
type QuestionType = 'likert' | 'agree-disagree';

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  type: { type: String, required: true, enum: ['likert', 'agree-disagree'] },
  description: String,
  isReverseScored: { type: Boolean, default: false },
  scaleLabels: {
    min: String,
    max: String
  },
  surveyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Survey', required: true }
}, {
  timestamps: true
});

// Add a pre-save hook to ensure isReverseScored is only true for likert questions
questionSchema.pre('save', function(next) {
  if (this.type !== 'likert' && this.isReverseScored === true) {
    this.isReverseScored = false;
  }
  next();
});

export const Survey_Question = mongoose.model('Survey_Question', questionSchema);
export type { QuestionType }; // Export the type