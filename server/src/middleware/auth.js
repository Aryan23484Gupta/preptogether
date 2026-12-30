import { createHash, randomBytes } from 'node:crypto';
import { Session, User } from '../models/index.js';
import { findOpenStream } from '../data/exams.js';
import { ApiError } from './errors.js';

const SESSION_DAYS = 90;

const hashToken = (token) => createHash('sha256').update(token).digest('hex');

// The token goes to the student once. Only its hash is stored.
export async function createSession(userId) {
  const token = randomBytes(32).toString('base64url');
  await Session.create({
    tokenHash: hashToken(token),
    userId,
    expiresAt: new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000),
  });
  return token;
}

export async function requireSignIn(req, res, next) {
  const [, token] = /^Bearer ([\w-]{20,200})$/i.exec(req.get('authorization') ?? '') ?? [];
  // TTL deletion can be late, so expiresAt is checked here too.
  const session =
    token && (await Session.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } }));
  const user = session && (await User.findById(session.userId));
  if (!user) throw new ApiError(401, 'signed_out', 'Please sign in again.');

  req.session = session;
  req.user = user;
  next();
}

export function requireExam(req, res, next) {
  const stream = findOpenStream(req.user.examId, req.user.streamId);
  if (!stream) throw new ApiError(409, 'no_exam', 'Choose your exam first.');
  req.stream = stream;
  next();
}
