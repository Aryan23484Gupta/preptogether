import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { DailyPractice, DifficultTopic, Group, Invite, Progress, Session, User } from '../src/models/index.js';
import { newPair, newStudent, startTestServer, today } from './helpers.js';

let server;
before(async () => (server = await startTestServer()));
after(() => server?.stop());

const signup = (body) => server.call('POST', '/api/auth/signup', { body });
const example = (name) => `${name}@example.com`;
const login = (body) => server.call('POST', '/api/auth/login', { body });

test('sign up saves a hashed password and a hashed token', async () => {
  const { status, body, raw } = await signup({ name: '  Asha   Rao ', username: 'Asha.Rao', email: ' Asha@Example.com ', password: 'my secret 1' });
  assert.equal(status, 201);
  assert.deepEqual(body.user, { name: 'Asha Rao', username: 'asha.rao', email: 'asha@example.com', examId: null, streamId: null, showGuide: true });
  assert.doesNotMatch(raw, /passwordHash|tokenHash/);

  const user = await User.findOne({ username: 'asha.rao' }).select('+passwordHash');
  assert.match(user.passwordHash, /^\$2[aby]\$11\$/);
  const session = await Session.findOne({ userId: user._id });
  assert.notEqual(session.tokenHash, body.token);
  assert.match(session.tokenHash, /^[0-9a-f]{64}$/);
});

test('a username can be used only once, also with capital letters or at the same moment', async () => {
  const body = { name: 'A', username: 'only_one', password: '12345678' };
  const answers = await Promise.all([
    signup({ ...body, email: example('one') }),
    signup({ ...body, email: example('two') }),
    signup({ ...body, username: 'ONLY_ONE', email: example('three') }),
  ]);
  assert.deepEqual(answers.map((a) => a.status).sort(), [201, 409, 409]);
});

test('sign up refuses bad input', async () => {
  const good = { name: 'A', username: 'good_name', email: example('good'), password: '12345678' };
  for (const bad of [
    { password: '1234567' },
    { password: 'x'.repeat(73) },
    { password: { $gt: '' } },
    { username: 'ab' },
    { username: 'has space' },
    { username: { $gt: '' } },
    { username: ['good_name'] },
    { username: 'me@example' },
    { email: undefined },
    { email: 'no-at-sign.com' },
    { email: 'two@@example.com' },
    { email: { $gt: '' } },
    { name: '   ' },
    { name: 'x'.repeat(41) },
    { name: 5 },
    { name: undefined },
  ]) {
    const { status, body } = await signup({ ...good, ...bad });
    assert.equal(status, 400, JSON.stringify(bad));
    assert.equal(body.error.code, 'invalid_input');
  }
  assert.equal((await signup('{"name":')).status, 400);
  assert.equal((await signup([])).status, 400);
  assert.equal((await server.call('POST', '/api/auth/signup')).status, 400);
  assert.equal(await User.countDocuments({ username: 'good_name' }), 0);
});

test('sign in works, and gives the same answer for a wrong password and an unknown username', async () => {
  const student = await newStudent(server);
  const right = await login({ username: ` ${student.username.toUpperCase()} `, password: student.password });
  assert.equal(right.status, 200);
  assert.ok(right.body.token);

  const wrong = await login({ username: student.username, password: 'not this one' });
  const unknown = await login({ username: 'nobody_here', password: 'not this one' });
  assert.equal(wrong.status, 401);
  assert.deepEqual(wrong.body, unknown.body);
});

test('sign in refuses MongoDB operators', async () => {
  const student = await newStudent(server);
  for (const body of [
    { username: { $gt: '' }, password: student.password },
    { username: student.username, password: { $gt: '' } },
    { username: { $ne: null }, password: { $ne: null } },
  ]) {
    assert.equal((await login(body)).status, 400);
  }
});

test('too many wrong passwords are stopped, right ones are not counted', async () => {
  const student = await newStudent(server);
  const other = await newStudent(server);
  const right = { username: student.username, password: student.password };
  for (let i = 0; i < 12; i += 1) assert.equal((await login(right)).status, 200);
  for (let i = 0; i < 8; i += 1) assert.equal((await login({ ...right, password: 'wrong wrong' })).status, 401);
  assert.equal((await login({ ...right, password: 'wrong wrong' })).status, 429);
  assert.equal((await login(right)).status, 429);
  assert.equal((await login({ username: other.username, password: other.password })).status, 200);
});

test('sign out ends only this sign-in', async () => {
  const student = await newStudent(server);
  const phone = (await login({ username: student.username, password: student.password })).body.token;
  assert.equal((await student.send('POST', '/api/auth/logout')).status, 204);
  assert.equal((await student.send('GET', `/api/state?day=${today()}`)).status, 401);
  assert.equal((await server.call('GET', `/api/state?day=${today()}`, { token: phone })).status, 200);
});

test('an expired session is refused even before MongoDB deletes it', async () => {
  const student = await newStudent(server);
  const user = await User.findOne({ username: student.username });
  await Session.updateMany({ userId: user._id }, { $set: { expiresAt: new Date(Date.now() - 1000) } });
  assert.equal((await student.send('GET', `/api/state?day=${today()}`)).status, 401);
});

test('every private address needs a sign-in', async () => {
  for (const [method, path] of [
    ['POST', '/api/auth/logout'],
    ['PUT', '/api/me/exam'],
    ['PUT', '/api/me/email'],
    ['PUT', '/api/me/password'],
    ['POST', '/api/me/delete'],
    ['GET', `/api/state?day=${today()}`],
    ['PUT', '/api/progress/prog-iteration'],
    ['DELETE', '/api/progress/prog-iteration'],
    ['PUT', '/api/revisions/prog-iteration'],
    ['DELETE', `/api/revisions/prog-iteration?day=${today()}`],
    ['PUT', '/api/difficult/prog-iteration'],
    ['DELETE', '/api/difficult/prog-iteration'],
    ['PUT', '/api/me/plan'],
    ['DELETE', '/api/me/plan'],
    ['PUT', '/api/goal'],
    ['DELETE', '/api/goal'],
    ['PUT', '/api/daily/quant'],
    ['DELETE', `/api/daily/quant?day=${today()}`],
    ['POST', '/api/invites'],
    ['GET', '/api/invites/123456'],
    ['POST', '/api/invites/123456/join'],
    ['DELETE', '/api/partner'],
  ]) {
    for (const token of [undefined, 'x'.repeat(43)]) {
      assert.equal((await server.call(method, path, { token })).status, 401, `${method} ${path}`);
    }
  }
});

test('an unknown address answers in JSON', async () => {
  const { status, body } = await server.call('GET', '/api/nothing');
  assert.equal(status, 404);
  assert.equal(body.error.code, 'not_found');
});

test('sign in works with the email too, and an email belongs to one account', async () => {
  const student = await newStudent(server);
  const answer = await login({ username: ` ${student.email.toUpperCase()} `, password: student.password });
  assert.equal(answer.status, 200);
  assert.equal(answer.body.user.username, student.username);
  assert.equal((await login({ username: student.email, password: 'wrong wrong' })).status, 401);

  const again = await signup({ name: 'B', username: 'someone_else', email: student.email.toUpperCase(), password: '12345678' });
  assert.equal(again.body.error.code, 'email_taken');
});

test('wrong passwords by username and by email count together', async () => {
  const student = await newStudent(server);
  for (let i = 0; i < 8; i += 1) {
    assert.equal((await login({ username: i % 2 ? student.email : student.username, password: 'wrong wrong' })).status, 401);
  }
  assert.equal((await login({ username: student.email, password: student.password })).status, 429);
  assert.equal((await login({ username: student.username, password: student.password })).status, 429);
});

test('accounts without an email still work and can add one with the password', async () => {
  const [old, alsoOld, other] = [await newStudent(server), await newStudent(server), await newStudent(server)];
  await User.updateMany({ username: { $in: [old.username, alsoOld.username] } }, { $unset: { email: 1 } });
  assert.equal((await login({ username: old.username, password: old.password })).body.user.email, null);

  const change = (email, password = old.password) => old.send('PUT', '/api/me/email', { email, password });
  assert.equal((await change('old@example.com', 'wrong wrong')).body.error.code, 'wrong_password');
  assert.equal((await change(other.email)).body.error.code, 'email_taken');
  assert.equal((await change({ $gt: '' })).status, 400);
  assert.equal((await change('Old@Example.com')).body.user.email, 'old@example.com');
  assert.equal((await login({ username: 'old@example.com', password: old.password })).status, 200);
});

test('change password needs the old one and signs out the other devices', async () => {
  const student = await newStudent(server);
  const phone = (await login({ username: student.username, password: student.password })).body.token;
  const change = (password, newPassword) => student.send('PUT', '/api/me/password', { password, newPassword });

  assert.equal((await change('wrong wrong', 'brand new one')).body.error.code, 'wrong_password');
  assert.equal((await change(student.password, 'short')).status, 400);
  assert.equal((await change(student.password, { $gt: '' })).status, 400);
  assert.equal((await change({ $gt: '' }, 'brand new one')).status, 400);
  assert.equal((await login({ username: student.username, password: student.password })).status, 200);

  assert.equal((await change(student.password, 'brand new one')).status, 204);
  assert.equal((await login({ username: student.username, password: student.password })).status, 401);
  assert.equal((await login({ username: student.username, password: 'brand new one' })).status, 200);
  assert.equal((await student.state()).user.username, student.username);
  assert.equal((await server.call('GET', `/api/state?day=${today()}`, { token: phone })).status, 401);
});

test('delete account needs the password, removes everything of this student and nothing of the partner', async () => {
  const [asha, ravi] = await newPair(server);
  const id = (await User.findOne({ username: asha.username }))._id;
  for (const student of [asha, ravi]) {
    await student.finish('prog-iteration');
    await student.send('PUT', '/api/daily/quant', { day: today() });
    await student.send('PUT', '/api/difficult/ds-array');
  }

  for (const [password, status] of [['wrong wrong', 403], [{ $gt: '' }, 400], [undefined, 400]]) {
    assert.equal((await asha.send('POST', '/api/me/delete', { password })).status, status);
  }
  assert.deepEqual((await asha.state()).me.doneTopics, ['prog-iteration']);
  assert.equal((await ravi.state()).partner.name, 'Asha');

  assert.equal((await asha.send('POST', '/api/me/delete', { password: asha.password })).status, 204);
  assert.equal(await User.countDocuments({ _id: id }), 0);
  assert.equal(await Group.countDocuments({ members: id }), 0);
  for (const model of [Session, Invite, Progress, DailyPractice, DifficultTopic]) {
    assert.equal(await model.countDocuments({ userId: id }), 0, model.modelName);
  }
  assert.equal((await asha.send('GET', `/api/state?day=${today()}`)).status, 401);
  assert.equal((await login({ username: asha.username, password: asha.password })).status, 401);

  const left = await ravi.state();
  assert.equal(left.partner, null);
  assert.deepEqual([left.me.doneTopics, left.me.daily], [['prog-iteration'], ['quant']]);
  assert.match(await ravi.invite(), /^\d{6}$/);
  const again = await signup({ name: 'Asha', username: asha.username, email: asha.email, password: '12345678' });
  assert.equal(again.status, 201);
});

test('an open invite stops working when its owner deletes the account', async () => {
  const [owner, friend] = [await newStudent(server), await newStudent(server)];
  const code = await owner.invite();
  assert.equal((await owner.send('POST', '/api/me/delete', { password: owner.password })).status, 204);
  assert.equal((await friend.join(code)).status, 404);
});

test('guessing the password on the Account page is limited too', async () => {
  const student = await newStudent(server);
  for (let i = 0; i < 8; i += 1) {
    const answer = i % 2
      ? await student.send('POST', '/api/me/delete', { password: 'wrong wrong' })
      : await student.send('PUT', '/api/me/password', { password: 'wrong wrong', newPassword: 'brand new one' });
    assert.equal(answer.status, 403);
  }
  assert.equal((await student.send('POST', '/api/me/delete', { password: student.password })).status, 429);
  assert.ok((await student.state()).user);
});

test('the guide is for new accounts, until it is finished or skipped', async () => {
  const { body } = await server.call('POST', '/api/auth/signup', {
    body: { name: 'Guide Reader', username: 'guide.reader', email: 'guide@example.com', password: 'longpassword' },
  });
  const { token } = body;
  const shown = async () => (await server.call('GET', `/api/state?day=${new Date().toISOString().slice(0, 10)}`, { token })).body.user.showGuide;
  assert.equal(await shown(), true);
  assert.equal((await server.call('PUT', '/api/me/guide', { token })).status, 204);
  assert.equal(await shown(), false);
  assert.equal((await server.call('PUT', '/api/me/guide')).status, 401);
});
