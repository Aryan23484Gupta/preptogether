import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { loadEnv } from '../src/config/env.js';

// Tests never read MONGODB_URI. They use a new database with a random name,
// so dropping it at the end can never touch real data.
export async function startTestServer(options) {
  loadEnv();
  const uri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017';
  const dbName = `sp_test_${randomBytes(6).toString('hex')}`;
  try {
    await connectDatabase(uri, { dbName });
  } catch (error) {
    throw new Error(
      `The tests need a MongoDB. Start a local one, or set TEST_MONGODB_URI in server/.env.\n${error.message}`,
    );
  }
  const server = createApp(options).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  return {
    base,
    dbName,
    async stop() {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
      if (mongoose.connection.name !== dbName) throw new Error('Refusing to drop a database that is not the test one.');
      await mongoose.connection.dropDatabase();
      await disconnectDatabase();
    },
    call: (method, path, { token, body, headers } = {}) => call(base, method, path, { token, body, headers }),
  };
}

async function call(base, method, path, { token, body, headers = {} }) {
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const raw = await response.text();
  let json = null;
  try {
    json = raw ? JSON.parse(raw) : null;
  } catch {
    // Not JSON, for example the page of the built client.
  }
  return { status: response.status, body: json, raw, headers: response.headers };
}

export const today = () => new Date().toISOString().slice(0, 10);
export const dayFromToday = (count) => new Date(Date.now() + count * 86400000).toISOString().slice(0, 10);

let counter = 0;

// A signed-up student with short helpers for the calls that most tests need.
export async function newStudent(server, name = 'Student', { exam = true } = {}) {
  counter += 1;
  const username = `student_${counter}`;
  const email = `${username}@example.com`;
  const password = 'correct horse';
  const { status, body } = await server.call('POST', '/api/auth/signup', { body: { name, username, email, password } });
  if (status !== 201) throw new Error(`Sign up failed: ${JSON.stringify(body)}`);

  const send = (method, path, data) => server.call(method, path, { token: body.token, body: data });
  const student = {
    name,
    username,
    email,
    password,
    token: body.token,
    send,
    state: async (day = today()) => (await send('GET', `/api/state?day=${day}`)).body,
    finish: (topicId, day = today()) => send('PUT', `/api/progress/${topicId}`, { day }),
    undo: (topicId) => send('DELETE', `/api/progress/${topicId}`),
    invite: async () => (await send('POST', '/api/invites')).body.invite.code,
    join: (code) => send('POST', `/api/invites/${code}/join`),
  };
  if (exam) await send('PUT', '/api/me/exam', { examId: 'sebi-grade-a', streamId: 'it' });
  return student;
}

export async function newPair(server, nameA = 'Asha', nameB = 'Ravi') {
  const [a, b] = [await newStudent(server, nameA), await newStudent(server, nameB)];
  const joined = await b.join(await a.invite());
  if (joined.status !== 201) throw new Error(`Join failed: ${JSON.stringify(joined.body)}`);
  return [a, b];
}
