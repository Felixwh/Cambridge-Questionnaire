import mongoose from 'mongoose';

const surveySchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  instructions: { type: String, required: true },
  // LTI-related fields
  ltiContextId: { type: String, unique: true, sparse: true },
  ltiResourceLinkId: { type: String, unique: true, sparse: true }
}, {
  timestamps: true
});

export const Survey = mongoose.model('Survey', surveySchema); 