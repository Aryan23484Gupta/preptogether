import { ApiError } from './errors.js';

// Every value from outside passes through here. Only plain text gets through, so an
// object such as {"$gt": ""} can never reach a MongoDB query.

const invalid = (message) => new ApiError(400, 'invalid_input', message);

export function text(value, label) {
  if (typeof value !== 'string') throw invalid(`${label} must be plain text.`);
  return value;
}

export function requireBody(req, res, next) {
  const { body } = req;
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw invalid('Send the data as a JSON object.');
  }
  next();
}

export function readName(value) {
  const name = text(value, 'Name').replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === '\u200c' || c === '\u200d' ? c : ''))
    .replace(/\s+/g, ' ')
    .trim();
  if (!/[\p{L}\p{N}]/u.test(name) || name.length > 40) {
    throw invalid('Write your name, using 1 to 40 letters.');
  }
  return name;
}

export function readUsername(value) {
  const username = text(value, 'Username').trim().toLowerCase();
  if (!/^[a-z0-9_.]{3,20}$/.test(username)) {
    throw invalid('Username must be 3 to 20 characters: English letters, numbers, dot or underscore.');
  }
  return username;
}

export function readEmail(value) {
  const email = text(value, 'Email').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw invalid('Write a full email address, for example asha@example.com.');
  }
  return email;
}

export function readNewPassword(value) {
  const password = text(value, 'Password');
  if ([...password].length < 8) throw invalid('Password must have at least 8 characters.');
  // bcrypt reads only the first 72 bytes, so a longer password would give false safety.
  if (Buffer.byteLength(password) > 72) throw invalid('Password is too long. Use at most 72 characters.');
  return password;
}

export function readInviteCode(value) {
  const code = text(value, 'Invite code');
  if (!/^\d{6}$/.test(code)) throw invalid('An invite code has 6 digits.');
  return code;
}

const DAY_MS = 24 * 60 * 60 * 1000;
export const toDay = (date) => date.toISOString().slice(0, 10);

export function addDays(day, count) {
  return toDay(new Date(Date.parse(`${day}T00:00:00Z`) + count * DAY_MS));
}

// The day comes from the student's own calendar. Anywhere on Earth it is
// at most one day away from the server's UTC date.
export function readDay(value) {
  const day = readDate(value, 'Day');
  const today = toDay(new Date());
  if (day < addDays(today, -1) || day > addDays(today, 1)) {
    throw new ApiError(400, 'wrong_date', 'The date on your phone or computer looks wrong. Please correct it.');
  }
  return day;
}

function readDate(value, label) {
  const day = text(value, label);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(day) ? new Date(`${day}T00:00:00Z`) : null;
  if (!date || Number.isNaN(date.getTime()) || toDay(date) !== day) {
    throw invalid(`${label} must be a real date, written as YYYY-MM-DD.`);
  }
  return day;
}

const MAX_PLAN_DAYS = 3 * 365;

export function readTargetDay(value, today) {
  const day = readDate(value, 'Target date');
  if (day < today) throw invalid('Choose a target date that is not in the past.');
  if (day > addDays(today, MAX_PLAN_DAYS)) throw invalid('Choose a target date in the next 3 years.');
  return day;
}

export function readWeeklyGoal(value) {
  if (!Number.isInteger(value) || value < 1 || value > 50) {
    throw invalid('The weekly goal must be a whole number from 1 to 50.');
  }
  return value;
}
