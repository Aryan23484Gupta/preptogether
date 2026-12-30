import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';
import { keepAwake } from '../src/keepAwake.js';
import { startTestServer } from './helpers.js';

let server;
before(async () => {
  server = await startTestServer();
});
after(() => server?.stop());

test('on Render the server visits its own health address again and again', async () => {
  const answers = [];
  const visit = async (url, options) => {
    const response = await fetch(url, options);
    answers.push([url, response.status]);
    return response;
  };
  const timer = keepAwake({ env: { RENDER_EXTERNAL_URL: server.base }, every: 20, visit });
  await wait(300);
  clearInterval(timer);
  assert.ok(answers.length >= 2);
  assert.deepEqual(answers[0], [`${server.base}/api/health`, 200]);
});

test('a failed visit does not stop the server or the next visits', async () => {
  let visits = 0;
  const visit = async () => {
    visits += 1;
    throw new Error('no network');
  };
  const timer = keepAwake({ env: { RENDER_EXTERNAL_URL: server.base }, every: 10, visit });
  await wait(120);
  clearInterval(timer);
  assert.ok(visits >= 2);
});

test('it is off on your own computer and with KEEP_AWAKE=0', () => {
  assert.equal(keepAwake({ env: {} }), null);
  assert.equal(keepAwake({ env: { RENDER_EXTERNAL_URL: server.base, KEEP_AWAKE: '0' } }), null);
});
