import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { mondayOf, readPlan, revisionsFor, streakOf } from '../src/controllers/studyRules.js';
import { Progress, User } from '../src/models/index.js';
import { dayFromToday, newPair, newStudent, startTestServer, today } from './helpers.js';

let server;
before(async () => (server = await startTestServer()));
after(() => server?.stop());

const idOf = async (student) => (await User.findOne({ username: student.username }))._id;
// Puts a topic in the past, which the API does not allow.
const finishedOn = async (student, topicId, day, revisedDays = []) =>
  Progress.create({ userId: await idOf(student), examId: 'sebi-grade-a', streamId: 'it', topicId, day, revisedDays });

test('a topic comes back 1, 7 and 30 days after finishing, and a late revision moves the next one', () => {
  const dueOn = (day, revisedDays) => revisionsFor([{ topicId: 't', day: '2026-12-01', revisedDays }], day)[0]?.round ?? null;
  assert.equal(dueOn('2026-12-01', []), null);
  assert.equal(dueOn('2026-12-02', []), 1);
  assert.equal(dueOn('2026-12-20', []), 1, 'it waits until it is done');
  assert.equal(dueOn('2026-12-07', ['2026-12-02']), null);
  assert.equal(dueOn('2026-12-08', ['2026-12-02']), 2);
  assert.equal(dueOn('2026-12-30', ['2026-12-02', '2026-12-08']), null);
  assert.equal(dueOn('2026-12-31', ['2026-12-02', '2026-12-08']), 3);
  assert.equal(dueOn('2027-12-31', ['2026-12-02', '2026-12-08', '2026-12-31']), null, 'three times is enough');
  assert.equal(dueOn('2026-12-11', ['2026-12-10']), null);
  assert.equal(dueOn('2026-12-16', ['2026-12-10']), 2);
  assert.equal(dueOn('2026-12-08', ['2026-12-02', '2026-12-08']), 2, 'done today stays in today’s list');
  assert.equal(revisionsFor([{ topicId: 'old', day: '2026-12-01' }], '2026-12-02').length, 1, 'progress saved before this feature');
  const order = [{ topicId: 'new', day: '2026-12-05' }, { topicId: 'old', day: '2026-12-01' }];
  assert.deepEqual(revisionsFor(order, '2026-12-09').map((t) => t.topicId), ['old', 'new']);
});

test('a streak counts days in a row, also over a new year, and today does not break it', () => {
  assert.equal(streakOf([], '2027-01-01'), 0);
  assert.equal(streakOf(['2026-12-30', '2026-12-31', '2027-01-01'], '2027-01-01'), 3);
  assert.equal(streakOf(['2026-12-30', '2026-12-31'], '2027-01-01'), 2);
  assert.equal(streakOf(['2026-12-29', '2026-12-30'], '2027-01-01'), 0);
  assert.equal(streakOf(['2026-12-29', '2026-12-31', '2027-01-01'], '2027-01-01'), 2);
  assert.equal(streakOf(['2027-01-01', '2027-01-02'], '2027-01-01'), 2);
  assert.equal(mondayOf('2027-01-03'), '2026-12-28');
  assert.equal(mondayOf('2027-01-04'), '2027-01-04');
});

test('the plan says how many topics today, and if the student is on time', () => {
  // 100 topics in 10 days, so 10 a day.
  const plan = { startDay: '2027-01-01', targetDay: '2027-01-10', startDone: 0 };
  const on = (day, done, doneToday = 0) => readPlan(plan, { total: 100, done, doneToday, day });
  assert.deepEqual(on('2027-01-01', 0), { targetDay: '2027-01-10', daysLeft: 10, todayGoal: 10, behind: 0, ahead: 0 });
  assert.deepEqual(on('2027-01-01', 10, 10), { targetDay: '2027-01-10', daysLeft: 10, todayGoal: 10, behind: 0, ahead: 0 });
  assert.equal(on('2027-01-01', 13, 13).ahead, 3);
  assert.deepEqual(on('2027-01-03', 11), { targetDay: '2027-01-10', daysLeft: 8, todayGoal: 12, behind: 9, ahead: 0 });
  assert.equal(on('2027-01-03', 20).behind, 0);
  assert.equal(on('2027-01-10', 95, 5).todayGoal, 10, 'today’s number does not move during the day');
  assert.equal(on('2027-01-05', 100).todayGoal, 0);
  assert.deepEqual(on('2027-01-11', 90), { targetDay: '2027-01-10', daysLeft: 0, todayGoal: 0, behind: 10, ahead: 0 });
  assert.equal(readPlan(null, {}), null);
});

test('a revision is saved once a day, can be undone, and counts as a study day', async () => {
  const student = await newStudent(server);
  await finishedOn(student, 'ds-array', dayFromToday(-3));
  await student.finish('ds-stack');
  const revise = (topicId, day = today()) => student.send('PUT', `/api/revisions/${topicId}`, { day });

  let { me } = await student.state();
  assert.deepEqual([me.toRevise, me.revised, me.doneToday], [[{ topicId: 'ds-array', round: 1 }], [], ['ds-stack']]);
  await student.undo('ds-stack');

  const answers = await Promise.all([revise('ds-array'), revise('ds-array'), revise('ds-array')]);
  assert.ok(answers.every((a) => a.status === 200));
  assert.deepEqual((await Progress.findOne({ userId: await idOf(student) })).revisedDays, [today()]);
  ({ me } = await student.state());
  assert.deepEqual([me.toRevise.length, me.revised, me.studyDays], [1, ['ds-array'], [dayFromToday(-3), today()]]);

  assert.equal((await student.send('DELETE', `/api/revisions/ds-array?day=${today()}`)).status, 200);
  assert.deepEqual((await student.state()).me.revised, []);

  assert.equal((await revise('ds-queue')).body.error.code, 'not_finished');
  assert.equal((await revise('no-such-topic')).status, 404);
  assert.equal((await revise('ds-array', { $gt: '' })).status, 400);
  assert.equal((await revise('ds-array', '2020-01-01')).status, 400);
});

test('difficult topics are saved once and only the student sees them', async () => {
  const [asha, ravi] = await newPair(server);
  await Promise.all([1, 2, 3].map(() => asha.send('PUT', '/api/difficult/ds-heap')));
  await asha.send('PUT', '/api/difficult/ds-queue');
  assert.deepEqual((await asha.state()).me.difficult.sort(), ['ds-heap', 'ds-queue']);
  const seen = await ravi.state();
  assert.deepEqual(seen.me.difficult, []);
  assert.deepEqual(Object.keys(seen.partner).sort(), ['doneTopics', 'lastWeek', 'name', 'streak', 'studyDays', 'thisWeek']);
  await asha.send('DELETE', '/api/difficult/ds-heap');
  assert.deepEqual((await asha.state()).me.difficult, ['ds-queue']);
  assert.equal((await asha.send('PUT', '/api/difficult/no-such-topic')).status, 404);
});

test('a plan is saved, checked and removed', async () => {
  const student = await newStudent(server);
  const save = (targetDay, day = today()) => student.send('PUT', '/api/me/plan', { targetDay, day });
  assert.equal((await student.state()).plan, null);
  await student.finish('ds-array');
  assert.equal((await save(dayFromToday(158))).status, 204);
  assert.deepEqual((await student.state()).plan, { targetDay: dayFromToday(158), daysLeft: 159, todayGoal: 2, behind: 0, ahead: 0 });
  assert.equal((await student.state()).user.plan, undefined);
  for (const bad of [dayFromToday(-1), dayFromToday(1200), '2027-02-30', 'soon', null, { $gt: '' }]) {
    assert.equal((await save(bad)).status, 400, String(bad));
  }
  assert.equal((await student.state()).plan.targetDay, dayFromToday(158));
  assert.equal((await student.send('DELETE', '/api/me/plan')).status, 204);
  assert.equal((await student.state()).plan, null);
});

test('partners share one weekly goal and see both results', async () => {
  const [asha, ravi] = await newPair(server);
  const save = (student, topics) => student.send('PUT', '/api/goal', { topics });
  assert.equal((await save(asha, 10)).status, 204);
  assert.equal((await ravi.state()).weeklyGoal, 10);
  assert.equal((await save(ravi, 12)).status, 204);

  const monday = mondayOf(today());
  const lastWeek = new Date(Date.parse(monday) - 86400000).toISOString().slice(0, 10);
  await finishedOn(asha, 'ds-array', monday);
  await finishedOn(asha, 'ds-stack', lastWeek);
  const [a, r] = [await asha.state(), await ravi.state()];
  assert.deepEqual([a.weeklyGoal, a.me.doneThisWeek, a.me.lastWeek], [12, ['ds-array'], 1]);
  assert.deepEqual([r.partner.thisWeek, r.partner.lastWeek], [1, 1]);

  for (const bad of [0, 51, 2.5, '10', null, { $gt: 0 }]) assert.equal((await save(asha, bad)).status, 400, String(bad));
  assert.equal((await asha.send('DELETE', '/api/goal')).status, 204);
  assert.equal((await ravi.state()).weeklyGoal, null);

  const alone = await newStudent(server);
  assert.equal((await save(alone, 10)).body.error.code, 'no_partner');
});
