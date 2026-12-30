import { DailyPractice, DifficultTopic, Progress } from '../models/index.js';
import { ApiError, isDuplicateKey } from '../middleware/errors.js';
import { readDay } from '../middleware/validate.js';
import { REVISION_COUNT } from './studyRules.js';

// The student always comes from the sign-in token, never from the request,
// so nobody can change another student's progress.
const owner = ({ user }) => ({ userId: user._id, examId: user.examId, streamId: user.streamId });

// Marking twice is fine: the first day is kept.
async function saveOnce(Model, key, extra = {}) {
  try {
    await Model.updateOne(key, { $setOnInsert: extra }, { upsert: true });
  } catch (error) {
    // Two taps at the same moment: the other one already saved it.
    if (!isDuplicateKey(error)) throw error;
  }
}

function topicKey(req) {
  const { topicId } = req.params;
  if (!req.stream.topicIds.has(topicId)) {
    throw new ApiError(404, 'no_topic', 'This topic is not in your exam.');
  }
  return { ...owner(req), topicId };
}

export async function markTopic(req, res) {
  const key = topicKey(req);
  await saveOnce(Progress, key, { day: readDay(req.body.day) });
  res.json({ topicId: key.topicId, done: true });
}

export async function undoTopic(req, res) {
  const key = topicKey(req);
  await Progress.deleteOne(key);
  res.json({ topicId: key.topicId, done: false });
}

// One revision for each topic and day. Doing it twice is fine.
export async function markRevision(req, res) {
  const key = topicKey(req);
  const day = readDay(req.body.day);
  await Progress.updateOne(
    { ...key, revisedDays: { $ne: day }, [`revisedDays.${REVISION_COUNT - 1}`]: { $exists: false } },
    { $push: { revisedDays: day } },
  );
  if (!(await Progress.exists(key))) {
    throw new ApiError(409, 'not_finished', 'Finish this topic first, then revise it.');
  }
  res.json({ topicId: key.topicId, day, revised: true });
}

export async function undoRevision(req, res) {
  const key = topicKey(req);
  const day = readDay(req.query.day);
  await Progress.updateOne(key, { $pull: { revisedDays: day } });
  res.json({ topicId: key.topicId, day, revised: false });
}

export async function markDifficult(req, res) {
  const key = topicKey(req);
  await saveOnce(DifficultTopic, key);
  res.json({ topicId: key.topicId, difficult: true });
}

export async function undoDifficult(req, res) {
  const key = topicKey(req);
  await DifficultTopic.deleteOne(key);
  res.json({ topicId: key.topicId, difficult: false });
}

function dailyKey(req, day) {
  const { itemId } = req.params;
  if (!req.stream.dailyIds.has(itemId)) {
    throw new ApiError(404, 'no_item', 'This daily practice item is not in your exam.');
  }
  return { ...owner(req), day: readDay(day), itemId };
}

export async function markDaily(req, res) {
  const key = dailyKey(req, req.body.day);
  await saveOnce(DailyPractice, key);
  res.json({ itemId: key.itemId, day: key.day, done: true });
}

export async function undoDaily(req, res) {
  const key = dailyKey(req, req.query.day);
  await DailyPractice.deleteOne(key);
  res.json({ itemId: key.itemId, day: key.day, done: false });
}
