import mongoose from 'mongoose';

const groupSchema = new mongoose.Schema({
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  weeklyGoal: { type: Number, default: null }, // topics that each member wants to finish in a week
  createdAt: { type: Date, default: Date.now },
});

// An index on a list covers each member, so one student can never be in two groups.
groupSchema.index({ members: 1 }, { unique: true });

export const Group = mongoose.model('Group', groupSchema, 'groups');
