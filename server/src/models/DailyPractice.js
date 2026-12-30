import mongoose from 'mongoose';

// One document for each finished daily practice item.
const dailyPracticeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  examId: { type: String, required: true },
  streamId: { type: String, required: true },
  day: { type: String, required: true }, // the student's own date, YYYY-MM-DD
  itemId: { type: String, required: true },
});

dailyPracticeSchema.index(
  { userId: 1, examId: 1, streamId: 1, day: 1, itemId: 1 },
  { unique: true },
);

export const DailyPractice = mongoose.model('DailyPractice', dailyPracticeSchema, 'dailypractices');
