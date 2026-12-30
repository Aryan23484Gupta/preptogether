import { exams, findOpenStream } from '../data/exams.js';
import { Group, Invite, User } from '../models/index.js';
import { ApiError } from '../middleware/errors.js';
import { text } from '../middleware/validate.js';
import { publicUser } from './publicUser.js';

export function listExams(req, res) {
  res.json({ exams });
}

export async function chooseExam(req, res) {
  const examId = text(req.body.examId, 'Exam');
  const streamId = text(req.body.streamId, 'Stream');
  if (!findOpenStream(examId, streamId)) {
    throw new ApiError(400, 'exam_not_open', 'This exam is not open yet.');
  }

  const { user } = req;
  const isChange = user.examId !== examId || user.streamId !== streamId;
  if (isChange && user.examId) {
    if (await Group.exists({ members: user._id })) {
      throw new ApiError(
        409,
        'has_partner',
        'You and your partner study the same exam. Stop studying together before you change it.',
      );
    }
    // An open invite was made for the old exam.
    await Invite.deleteOne({ userId: user._id });
  }

  // A plan belongs to one exam.
  const changes = isChange ? { examId, streamId, plan: null } : { examId, streamId };
  const updated = await User.findByIdAndUpdate(user._id, { $set: changes }, { returnDocument: 'after' });
  res.json({ user: publicUser(updated) });
}
