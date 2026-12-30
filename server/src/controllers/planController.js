import { Group, Progress, User } from '../models/index.js';
import { ApiError } from '../middleware/errors.js';
import { readDay, readTargetDay, readWeeklyGoal } from '../middleware/validate.js';

// A new target date starts a new plan from today.
export async function savePlan(req, res) {
  const startDay = readDay(req.body.day);
  const targetDay = readTargetDay(req.body.targetDay, startDay);
  const { _id: userId, examId, streamId } = req.user;
  const startDone = await Progress.countDocuments({
    userId,
    examId,
    streamId,
    topicId: { $in: [...req.stream.topicIds] },
  });
  await User.updateOne({ _id: userId }, { $set: { plan: { startDay, targetDay, startDone } } });
  res.status(204).end();
}

export async function deletePlan(req, res) {
  await User.updateOne({ _id: req.user._id }, { $set: { plan: null } });
  res.status(204).end();
}

// Both partners share one goal, and both can change it.
async function setGoal(req, weeklyGoal) {
  const { matchedCount } = await Group.updateOne({ members: req.user._id }, { $set: { weeklyGoal } });
  return matchedCount > 0;
}

export async function saveGoal(req, res) {
  const topics = readWeeklyGoal(req.body.topics);
  if (!(await setGoal(req, topics))) {
    throw new ApiError(409, 'no_partner', 'You need a study partner to set a weekly goal together.');
  }
  res.status(204).end();
}

export async function deleteGoal(req, res) {
  await setGoal(req, null);
  res.status(204).end();
}
