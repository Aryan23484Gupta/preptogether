import mongoose from 'mongoose';

// One document for each topic that a student marked as difficult.
const difficultTopicSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  examId: { type: String, required: true },
  streamId: { type: String, required: true },
  topicId: { type: String, required: true },
});

difficultTopicSchema.index({ userId: 1, examId: 1, streamId: 1, topicId: 1 }, { unique: true });

export const DifficultTopic = mongoose.model('DifficultTopic', difficultTopicSchema, 'difficulttopics');
