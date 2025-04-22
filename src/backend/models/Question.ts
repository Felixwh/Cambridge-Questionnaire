import mongoose, { Schema, Document } from 'mongoose';
// No need to import Questionnaire model here for schema definition, only for type usage if needed elsewhere

// Define possible question types
type QuestionType = 'likert' | 'checkbox';

// Interface representing a Question document in MongoDB.
interface IQuestion extends Document {
  text: string;
  description?: string; // Optional description for the question
  type: QuestionType;
  questionnaire: mongoose.Types.ObjectId; // Reference to the Questionnaire document
  isReverseScored?: boolean; // Optional flag for reverse scoring (relevant for likert)
}

// Schema corresponding to the document interface.
const QuestionSchema: Schema = new Schema({
  text: {
    type: String,
    required: [true, 'Question text is required.'],
    trim: true,
  },
  description: { // Added description field
    type: String,
    trim: true,
    default: null, // Explicitly null if not provided
  },
  type: {
    type: String,
    enum: ['likert', 'checkbox'],
    required: [true, 'Question type is required.'],
    default: 'likert', // Default type is likert
  },
  questionnaire: { // Changed from questionnaireIdentifier to questionnaire reference
    type: Schema.Types.ObjectId,
    ref: 'Questionnaire', // Links to the Questionnaire model
    required: [true, 'Questionnaire reference is required.'],
    index: true, // Good practice to index reference fields
  },
  isReverseScored: { // Added reverse scoring flag
    type: Boolean,
    default: false, // Defaults to not reverse scored
  },
}, {
  timestamps: true // Automatically add createdAt and updatedAt fields
});

// Add a pre-save hook to ensure isReverseScored is only true for likert questions (optional but good practice)
QuestionSchema.pre('save', function(next) {
  // 'this' refers to the document being saved
  if (this.type !== 'likert' && this.isReverseScored === true) {
    // If it's not a likert question, force isReverseScored to false
    this.isReverseScored = false;
  }
  next(); // Continue with the save operation
});


// Create and export the Mongoose model
const Question = mongoose.model<IQuestion>('Question', QuestionSchema);

export default Question;
export type { IQuestion, QuestionType }; // Export the interface and type