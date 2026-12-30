import mongoose from 'mongoose';

// One document for each finished topic.
const progressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  examId: { type: String, required: true },
  streamId: { type: String, required: true },
  topicId: { type: String, required: true },
  day: { type: String, required: true }, // the student's own date, YYYY-MM-DD
  revisedDays: { type: [String], default: [] }, // one day for each revision, oldest first
});

progressSchema.index({ userId: 1, examId: 1, streamId: 1, topicId: 1 }, { unique: true });

export const Progress = mongoose.model('Progress', progressSchema, 'progress');
