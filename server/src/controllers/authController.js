import bcrypt from 'bcryptjs';
import { DailyPractice, DifficultTopic, Invite, Progress, Session, User } from '../models/index.js';
import { createSession } from '../middleware/auth.js';
import { ApiError, isDuplicateKey } from '../middleware/errors.js';
import { readEmail, readName, readNewPassword, readUsername, text } from '../middleware/validate.js';
import { endPartnership } from './partnerController.js';
import { publicUser } from './publicUser.js';

const HASH_ROUNDS = 11;
// Compared when the username does not exist, so both cases take the same time.
const dummyHash = bcrypt.hash('no such student', HASH_ROUNDS);

export async function signup(req, res) {
  const name = readName(req.body.name);
  const username = readUsername(req.body.username);
  const email = readEmail(req.body.email);
  const passwordHash = await bcrypt.hash(readNewPassword(req.body.password), HASH_ROUNDS);

  let user;
  try {
    user = await User.create({ name, username, email, passwordHash, showGuide: true });
  } catch (error) {
    throw explainDuplicate(error);
  }
  res.status(201).json({ token: await createSession(user._id), user: publicUser(user) });
}

function explainDuplicate(error) {
  if (!isDuplicateKey(error)) return error;
  return error.keyPattern?.email
    ? new ApiError(409, 'email_taken', 'Another account already uses this email.')
    : new ApiError(409, 'username_taken', 'This username is already taken. Try another one.');
}

// Runs before the wrong-password limit. The limit counts by account, so using the
// username and the email in turn does not give extra tries.
export async function findAccount(req, res, next) {
  // The field is called username, but it takes both. A username never has an @ in it.
  const typed = text(req.body.username, 'Username or email').trim().toLowerCase().slice(0, 254);
  const password = text(req.body.password, 'Password');
  const user = await User.findOne(typed.includes('@') ? { email: typed } : { username: typed }).select('+passwordHash');
  req.account = { key: user?.id ?? typed, user, password };
  next();
}

export async function findMyAccount(req, res, next) {
  const password = text(req.body.password, 'Password');
  const user = await User.findById(req.user._id).select('+passwordHash');
  req.account = { key: req.user.id, user, password };
  next();
}

async function isRightPassword({ user, password }) {
  const isRight = await bcrypt.compare(password, user?.passwordHash ?? (await dummyHash));
  return Boolean(user) && isRight;
}

export async function login(req, res) {
  if (!(await isRightPassword(req.account))) {
    throw new ApiError(401, 'wrong_login', 'The username, email or password is wrong.');
  }
  const { user } = req.account;
  res.json({ token: await createSession(user._id), user: publicUser(user) });
}

// Changing how the account opens, or deleting it, needs the password again.
async function requireRightPassword(account) {
  if (!(await isRightPassword(account))) throw new ApiError(403, 'wrong_password', 'The password is wrong.');
}

export async function changeEmail(req, res) {
  const email = readEmail(req.body.email);
  await requireRightPassword(req.account);
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { $set: { email } }, { returnDocument: 'after' });
    res.json({ user: publicUser(user) });
  } catch (error) {
    throw explainDuplicate(error);
  }
}

export async function changePassword(req, res) {
  const newPassword = readNewPassword(req.body.newPassword);
  await requireRightPassword(req.account);
  const passwordHash = await bcrypt.hash(newPassword, HASH_ROUNDS);
  await User.updateOne({ _id: req.user._id }, { $set: { passwordHash } });
  // Someone who knew the old password may be signed in on another device.
  await Session.deleteMany({ userId: req.user._id, _id: { $ne: req.session._id } });
  res.status(204).end();
}

// The student finished or skipped the guide, on the website or in the app.
export async function finishGuide(req, res) {
  await User.updateOne({ _id: req.user._id }, { $set: { showGuide: false } });
  res.status(204).end();
}

export async function deleteAccount(req, res) {
  await requireRightPassword(req.account);
  const userId = req.user._id;
  // The account goes after its data, so if something fails the student can try again.
  await deleteStudyData(userId);
  await User.deleteOne({ _id: userId });
  await Session.deleteMany({ userId });
  // Once more, for a tap or an invite that was being saved in the same moment.
  await deleteStudyData(userId);
  res.status(204).end();
}

async function deleteStudyData(userId) {
  await endPartnership(userId);
  await Promise.all([Invite, Progress, DailyPractice, DifficultTopic].map((model) => model.deleteMany({ userId })));
}

export async function logout(req, res) {
  await Session.deleteOne({ _id: req.session._id });
  res.status(204).end();
}
