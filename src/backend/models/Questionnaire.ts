import mongoose, { Schema, Document } from 'mongoose';

// Interface representing a Questionnaire document
interface IQuestionnaire extends Document {
  name: string; // e.g., "Big Five Inventory", "Terms and Conditions"
  description?: string; // Optional description of the questionnaire
}

// Schema for Questionnaire
const QuestionnaireSchema: Schema = new Schema({
  name: {
    type: String,
    required: [true, 'Questionnaire name is required.'],
    unique: true, // Ensure questionnaire names are unique
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true // Automatically add createdAt and updatedAt fields
});

// Create and export the Mongoose model
const Questionnaire = mongoose.model<IQuestionnaire>('Questionnaire', QuestionnaireSchema);

export default Questionnaire;
export type { IQuestionnaire };