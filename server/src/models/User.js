import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, lowercase: true },
  // Accounts from the first version have no email until the student adds one.
  email: { type: String, lowercase: true },
  // select: false keeps the hash out of every query that does not ask for it by name.
  passwordHash: { type: String, required: true, select: false },
  examId: { type: String, default: null },
  streamId: { type: String, default: null },
  // The study plan: finish everything by targetDay. startDone is what was finished on startDay.
  plan: {
    type: new mongoose.Schema({ startDay: String, targetDay: String, startDone: Number }, { _id: false }),
    default: null,
  },
  // True for a new account, until the student finishes or skips the guide.
  showGuide: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

userSchema.index({ username: 1 }, { unique: true });

// Unique, but only among the accounts that have an email.
userSchema.index({ email: 1 }, { unique: true, partialFilterExpression: { email: { $type: 'string' } } });

export const User = mongoose.model('User', userSchema, 'users');
