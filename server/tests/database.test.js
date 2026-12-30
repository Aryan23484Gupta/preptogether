import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/db.js';
import { SERVER_DIR } from '../src/config/env.js';
import { startTestServer } from './helpers.js';

let server;
let clientDir;
before(async () => {
  clientDir = await mkdtemp(path.join(os.tmpdir(), 'sp-client-'));
  await mkdir(path.join(clientDir, 'assets'));
  await writeFile(path.join(clientDir, 'index.html'), '<title>built client</title>');
  await writeFile(path.join(clientDir, 'assets', 'app.js'), '1');
  server = await startTestServer({ clientDir });
});
after(async () => {
  await server?.stop();
  await rm(clientDir, { recursive: true, force: true });
});

test('all unique and TTL indexes exist', async () => {
  const describe = async (name) =>
    (await mongoose.connection.collection(name).indexes())
      .filter((index) => index.name !== '_id_')
      .map((i) => `${Object.keys(i.key).join('+')}${i.unique ? ' unique' : ''}${i.expireAfterSeconds === 0 ? ' ttl' : ''}`)
      .sort();
  assert.deepEqual(await describe('users'), ['email unique', 'username unique']);
  assert.deepEqual(await describe('sessions'), ['expiresAt ttl', 'tokenHash unique']);
  assert.deepEqual(await describe('groups'), ['members unique']);
  assert.deepEqual(await describe('invites'), ['code unique', 'expiresAt ttl', 'userId unique']);
  assert.deepEqual(await describe('progress'), ['userId+examId+streamId+topicId unique']);
  assert.deepEqual(await describe('difficulttopics'), ['userId+examId+streamId+topicId unique']);
  assert.deepEqual(await describe('dailypractices'), ['userId+examId+streamId+day+itemId unique']);
});

test('a missing connection string gives a clear message', async () => {
  for (const uri of [undefined, '', '  ']) await assert.rejects(connectDatabase(uri), /MONGODB_URI is missing/);
});

test('the server stops when the connection fails, and never prints the password', async () => {
  const start = (MONGODB_URI) =>
    new Promise((resolve) => {
      execFile(
        process.execPath,
        ['src/index.js'],
        { cwd: SERVER_DIR, env: { ...process.env, MONGODB_URI, PORT: '0' }, timeout: 30000 },
        (error, stdout, stderr) => resolve({ code: error?.code, output: stdout + stderr }),
      );
    });
  const [down, badlyWritten] = await Promise.all([
    start('mongodb://someone:s3cretpass@127.0.0.1:1/db'),
    start('someone:s3cretpass@cluster'),
  ]);
  for (const { code, output } of [down, badlyWritten]) {
    assert.equal(code, 1);
    assert.match(output, /The server did not start/);
    assert.doesNotMatch(output, /s3cretpass/);
  }
  assert.match(down.output, /Could not connect to MongoDB/);
  assert.match(badlyWritten.output, /not written correctly/);
});

test('the server also sends the built client, for every page address', async () => {
  for (const page of ['/', '/path', '/join/123456']) {
    const { status, raw } = await server.call('GET', page);
    assert.equal(status, 200);
    assert.match(raw, /built client/);
  }
  assert.equal((await server.call('GET', '/assets/app.js')).status, 200);
  assert.equal((await server.call('GET', '/assets/missing.js')).status, 404);
});
