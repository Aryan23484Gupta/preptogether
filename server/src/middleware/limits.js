import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { ApiError } from './errors.js';

const WINDOW_MINUTES = 15;

// Counts only wrong tries. A right try is taken off the count again.
function limitWrongTries({ limit, key, isWrong, message }) {
  return rateLimit({
    windowMs: WINDOW_MINUTES * 60 * 1000,
    limit,
    keyGenerator: key,
    skipSuccessfulRequests: true,
    requestWasSuccessful: (req, res) => !isWrong(res),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res, next) => next(new ApiError(429, 'too_many_tries', message)),
  });
}

const byIp = (req) => ipKeyGenerator(req.ip);

export function createLimits() {
  const password = {
    isWrong: (res) => res.statusCode === 401 || res.statusCode === 403,
    message: `Too many wrong passwords. Wait ${WINDOW_MINUTES} minutes, then try again.`,
  };
  const invite = {
    isWrong: (res) => res.statusCode === 404,
    message: `Too many wrong codes. Wait ${WINDOW_MINUTES} minutes, then try again.`,
  };
  return {
    wrongPassword: [
      limitWrongTries({ ...password, limit: 100, key: byIp }),
      limitWrongTries({ ...password, limit: 8, key: (req) => `${req.account.key}|${byIp(req)}` }),
    ],
    wrongInviteCode: [
      limitWrongTries({ ...invite, limit: 60, key: byIp }),
      limitWrongTries({ ...invite, limit: 10, key: (req) => req.user.id }),
    ],
  };
}
