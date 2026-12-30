import { randomInt } from 'node:crypto';
import { findOpenStream } from '../data/exams.js';
import { Group, Invite, User } from '../models/index.js';
import { ApiError, isDuplicateKey } from '../middleware/errors.js';
import { readInviteCode } from '../middleware/validate.js';

const INVITE_DAYS = 7;

const alreadyPartnered = () =>
  new ApiError(409, 'has_partner', 'You already have a study partner. Stop studying together first.');
const inviterTaken = (name) =>
  new ApiError(409, 'inviter_has_partner', `${name} already has a study partner.`);
const badCode = () =>
  new ApiError(
    404,
    'bad_code',
    'This code does not work. It may be wrong, already used, or older than 7 days. Ask your friend for a new code.',
  );

const inGroup = (userId) => Group.exists({ members: userId });

// Makes a new code. Any older code of this student stops working.
export async function createInvite(req, res) {
  const userId = req.user._id;
  if (await inGroup(userId)) throw alreadyPartnered();

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = String(randomInt(1_000_000)).padStart(6, '0');
    const expiresAt = new Date(Date.now() + INVITE_DAYS * 24 * 60 * 60 * 1000);
    try {
      await Invite.updateOne({ userId }, { $set: { code, expiresAt } }, { upsert: true });
      return res.status(201).json({ invite: { code, expiresAt } });
    } catch (error) {
      // The code belongs to someone else, or two requests came together. Try another code.
      if (!isDuplicateKey(error)) throw error;
    }
  }
  throw new ApiError(503, 'no_code', 'Could not make a code. Please try again.');
}

// Finds an open invite and checks everything that does not change the database.
async function findInvite(req) {
  const code = readInviteCode(req.params.code);
  const invite = await Invite.findOne({ code, expiresAt: { $gt: new Date() } });
  const inviter = invite && (await User.findById(invite.userId));
  if (!inviter || !findOpenStream(inviter.examId, inviter.streamId)) throw badCode();
  if (inviter._id.equals(req.user._id)) {
    throw new ApiError(400, 'own_code', 'This is your own code. Send it to your friend.');
  }
  return { invite, inviter };
}

export async function getInvite(req, res) {
  const { invite, inviter } = await findInvite(req);
  res.json({
    invite: {
      code: invite.code,
      name: inviter.name,
      examId: inviter.examId,
      streamId: inviter.streamId,
      expiresAt: invite.expiresAt,
    },
  });
}

export async function joinInvite(req, res) {
  const { user } = req;
  const { invite, inviter } = await findInvite(req);
  const { examId, streamId } = inviter;

  if (user.examId && (user.examId !== examId || user.streamId !== streamId)) {
    throw new ApiError(
      409,
      'different_exam',
      `${inviter.name} is preparing for a different exam. Choose the same exam first.`,
    );
  }
  if (await inGroup(user._id)) throw alreadyPartnered();
  if (await inGroup(inviter._id)) throw inviterTaken(inviter.name);

  // A new student who came by the link starts with the same exam as the friend.
  if (!user.examId) {
    await User.updateOne({ _id: user._id, examId: null }, { $set: { examId, streamId } });
  }

  // Taking the invite is one atomic step, so only one student can ever use a code.
  const taken = await Invite.findOneAndDelete({
    _id: invite._id,
    code: invite.code,
    expiresAt: { $gt: new Date() },
  });
  if (!taken) throw badCode();

  try {
    await Group.create({ members: [inviter._id, user._id] });
  } catch (error) {
    if (!isDuplicateKey(error)) {
      await giveBack(taken);
      throw error;
    }
    // One of the two joined someone else in the same moment.
    if (await inGroup(inviter._id)) throw inviterTaken(inviter.name);
    await giveBack(taken);
    throw alreadyPartnered();
  }
  await Invite.deleteMany({ userId: { $in: [inviter._id, user._id] } });
  res.status(201).json({ partner: { name: inviter.name } });
}

async function giveBack({ code, userId, expiresAt }) {
  try {
    await Invite.create({ code, userId, expiresAt });
  } catch (error) {
    // The owner made a newer code in the meantime, which is just as good.
    if (!isDuplicateKey(error)) console.error(error);
  }
}

export async function leavePartner(req, res) {
  await endPartnership(req.user._id);
  res.status(204).end();
}

export async function endPartnership(me) {
  const group = await Group.findOne({ members: me });
  if (group) {
    // A pair ends when one leaves. A bigger group, in a later version, only loses this student.
    const ended = await Group.deleteOne({ _id: group._id, 'members.2': { $exists: false } });
    if (!ended.deletedCount) await Group.updateOne({ _id: group._id }, { $pull: { members: me } });
    // No old code may bring a partner back without a new invite.
    await Invite.deleteMany({ userId: { $in: ended.deletedCount ? group.members : [me] } });
  }
}
