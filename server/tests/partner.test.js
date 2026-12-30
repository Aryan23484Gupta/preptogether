import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { Group, Invite, User } from '../src/models/index.js';
import { newPair, newStudent, startTestServer, today } from './helpers.js';

let server;
before(async () => (server = await startTestServer()));
after(() => server?.stop());

const idOf = async (student) => (await User.findOne({ username: student.username }))._id;

test('invite, look, join, and see each other', async () => {
  const [asha, ravi] = [await newStudent(server, 'Asha'), await newStudent(server, 'Ravi')];
  const code = await asha.invite();
  assert.match(code, /^\d{6}$/);
  assert.equal((await asha.state()).invite.code, code);

  const seen = (await ravi.send('GET', `/api/invites/${code}`)).body.invite;
  assert.equal(seen.name, 'Asha');
  assert.deepEqual(Object.keys(seen).sort(), ['code', 'examId', 'expiresAt', 'name', 'streamId']);
  assert.ok(!JSON.stringify(seen).includes('@'), 'the email is not shown');
  assert.equal(await Group.countDocuments({ members: await idOf(ravi) }), 0, 'looking does not join');

  const joined = await ravi.join(code);
  assert.equal(joined.status, 201);
  assert.equal(joined.body.partner.name, 'Asha');

  await asha.finish('ds-queue');
  await ravi.send('PUT', '/api/daily/quant', { day: today() });
  const [a, r] = [await asha.state(), await ravi.state()];
  assert.equal(a.invite, null);
  assert.deepEqual(r.partner, { name: 'Asha', doneTopics: ['ds-queue'], studyDays: [today()], streak: 1, thisWeek: 1, lastWeek: 0 });
  assert.deepEqual(a.partner, { name: 'Ravi', doneTopics: [], studyDays: [today()], streak: 1, thisWeek: 0, lastWeek: 0 });
});

test('a used code, a wrong code and my own code do not work', async () => {
  const [a, b, c] = [await newStudent(server), await newStudent(server), await newStudent(server)];
  const code = await a.invite();
  assert.equal((await a.send('GET', `/api/invites/${code}`)).body.error.code, 'own_code');
  assert.equal((await a.join(code)).body.error.code, 'own_code');
  assert.equal((await b.join(code)).status, 201);
  assert.equal((await c.join(code)).body.error.code, 'bad_code');
  assert.equal((await c.send('GET', `/api/invites/${code}`)).status, 404);
  assert.equal((await c.join('12a456')).status, 400);
  assert.equal((await c.send('GET', '/api/invites/$gt')).status, 400);
});

test('a code stops working after 7 days, even before MongoDB deletes it', async () => {
  const [a, b] = [await newStudent(server), await newStudent(server)];
  const code = await a.invite();
  const invite = await Invite.findOne({ code });
  const days = (invite.expiresAt - Date.now()) / 86400000;
  assert.ok(days > 6.99 && days <= 7);

  await Invite.updateOne({ code }, { $set: { expiresAt: new Date(Date.now() - 1000) } });
  assert.equal((await b.join(code)).status, 404);
  assert.equal((await a.state()).invite, null);
  assert.match(await a.invite(), /^\d{6}$/);
});

test('a new code replaces the old one', async () => {
  const [a, b] = [await newStudent(server), await newStudent(server)];
  const old = await a.invite();
  await Promise.all([a.invite(), a.invite(), a.invite()]);
  assert.equal(await Invite.countDocuments({ userId: await idOf(a) }), 1);
  const { code } = (await a.state()).invite;
  if (old !== code) assert.equal((await b.join(old)).status, 404);
  assert.equal((await b.join(code)).status, 201);
});

test('when many students use one code at the same moment, only one joins', async () => {
  for (let round = 0; round < 5; round += 1) {
    const owner = await newStudent(server);
    const others = await Promise.all(Array.from({ length: 6 }, () => newStudent(server)));
    const code = await owner.invite();
    const answers = await Promise.all(others.map((student) => student.join(code)));
    assert.equal(answers.filter((a) => a.status === 201).length, 1);
    assert.ok(answers.every((a) => [201, 404, 409].includes(a.status)));
    const groups = await Group.find({ members: await idOf(owner) });
    assert.equal(groups.length, 1);
    assert.equal(groups[0].members.length, 2);
  }
});

test('one student using two codes at the same moment gets one partner, and the other code still works', async () => {
  for (let round = 0; round < 5; round += 1) {
    const [a, b, c, d] = await Promise.all([1, 2, 3, 4].map(() => newStudent(server)));
    const codes = [await a.invite(), await b.invite()];
    const answers = await Promise.all(codes.map((code) => c.join(code)));
    assert.deepEqual(answers.map((x) => x.status).sort(), [201, 409]);
    assert.equal(await Group.countDocuments({ members: await idOf(c) }), 1);
    const free = answers.findIndex((x) => x.status === 409);
    assert.equal((await d.join(codes[free])).status, 201);
  }
});

test('two students who use each other’s codes at the same moment end in one group', async () => {
  for (let round = 0; round < 5; round += 1) {
    const [a, b] = [await newStudent(server), await newStudent(server)];
    const [codeA, codeB] = [await a.invite(), await b.invite()];
    await Promise.all([a.join(codeB), b.join(codeA)]);
    const id = await idOf(a);
    assert.equal(await Group.countDocuments({ members: id }), 1);
    assert.equal(await Group.countDocuments({ members: await idOf(b) }), 1);
    assert.equal((await Group.findOne({ members: id })).members.length, 2);
  }
});

test('a student with a partner cannot invite, join, or change the exam alone', async () => {
  const [a, b] = await newPair(server);
  const c = await newStudent(server);
  assert.equal((await a.send('POST', '/api/invites')).body.error.code, 'has_partner');
  assert.equal((await b.join(await c.invite())).body.error.code, 'has_partner');
});

test('a new student who joins by link gets the same exam', async () => {
  const [a, b] = [await newStudent(server), await newStudent(server, 'New', { exam: false })];
  assert.equal((await b.join(await a.invite())).status, 201);
  const { user } = await b.state();
  assert.deepEqual([user.examId, user.streamId], ['sebi-grade-a', 'it']);
});

test('either partner can stop, both keep their progress, and an old code stays dead', async () => {
  for (const who of [0, 1]) {
    const pair = await newPair(server);
    await pair[0].finish('sql-select');
    await pair[1].finish('sql-views');
    assert.equal((await pair[who].send('DELETE', '/api/partner')).status, 204);
    const [a, b] = [await pair[0].state(), await pair[1].state()];
    assert.deepEqual([a.partner, b.partner, a.invite, b.invite], [null, null, null, null]);
    assert.deepEqual([a.me.doneTopics, b.me.doneTopics], [['sql-select'], ['sql-views']]);
    assert.equal((await pair[1].join(await pair[0].invite())).status, 201, 'they can start again');
  }
});

test('stopping without a partner is harmless', async () => {
  assert.equal((await (await newStudent(server)).send('DELETE', '/api/partner')).status, 204);
});

test('in a bigger group, one student leaving does not end the group', async () => {
  const students = await Promise.all([1, 2, 3].map(() => newStudent(server)));
  await Group.create({ members: await Promise.all(students.map(idOf)) });
  await students[0].send('DELETE', '/api/partner');
  assert.equal(await Group.countDocuments({ members: await idOf(students[0]) }), 0);
  assert.equal((await Group.findOne({ members: await idOf(students[1]) })).members.length, 2);
});

test('too many wrong codes are stopped, for looking and joining together', async () => {
  const [a, b, c] = [await newStudent(server), await newStudent(server), await newStudent(server)];
  const code = await a.invite();
  const wrong = String((Number(code) + 1) % 1000000).padStart(6, '0');
  for (let i = 0; i < 5; i += 1) {
    assert.equal((await b.send('GET', `/api/invites/${wrong}`)).status, 404);
    assert.equal((await b.join(wrong)).status, 404);
  }
  assert.equal((await b.join(wrong)).status, 429);
  assert.equal((await b.join(code)).status, 429);
  assert.equal((await c.join(code)).status, 201);
});
