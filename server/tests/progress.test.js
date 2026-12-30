import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { DailyPractice, Progress, User } from '../src/models/index.js';
import { dayFromToday, newPair, newStudent, startTestServer, today } from './helpers.js';

let server;
before(async () => (server = await startTestServer()));
after(() => server?.stop());

const nothing = {
  doneTopics: [], doneToday: [], doneThisWeek: [], lastWeek: 0, studyDays: [], streak: 0,
  daily: [], difficult: [], toRevise: [], revised: [],
};

test('the exam list has one open stream, and all four papers are complete', async () => {
  const { body } = await server.call('GET', '/api/exams');
  const [sebi, ...others] = body.exams;
  assert.equal(sebi.status, 'open');
  assert.deepEqual(sebi.streams.filter((s) => s.status === 'open').map((s) => s.id), ['it']);
  assert.equal(sebi.streams.length, 6);
  assert.deepEqual(others.map((e) => [e.name, e.status]), [['RBI Grade B', 'soon'], ['NABARD Grade A', 'soon'], ['UPSC', 'soon']]);

  const { steps, papers } = sebi.streams[0];
  const topics = steps.flatMap((step) => step.topics);
  assert.equal(steps.length, 19);
  assert.equal(topics.length, 160);
  assert.equal(new Set(topics.map((topic) => topic.id)).size, 160);
  for (const paper of papers) {
    const marks = steps.flatMap((step) => step.marks).filter((mark) => mark.paper === paper.id);
    assert.equal(marks.reduce((sum, mark) => sum + mark.marks, 0), 100, `${paper.id} adds up to 100 marks`);
  }
  // Paper by paper: every step of one paper comes before the first step of the next one.
  const order = steps.map((step) => Math.min(...step.marks.map((m) => papers.findIndex((p) => p.id === m.paper))));
  assert.deepEqual(order, [...order].sort());
  assert.deepEqual(papers.map((p) => p.id), ['phase1-paper1', 'phase1-paper2', 'phase2-paper1', 'phase2-paper2']);
  for (const topic of topics) {
    assert.ok(['high', 'medium', 'low'].includes(topic.priority), topic.id);
    assert.ok(topic.covers.length > 0, topic.id);
  }
});

test('only an open exam can be chosen, and progress needs an exam', async () => {
  const student = await newStudent(server, 'New', { exam: false });
  assert.equal((await student.finish('prog-iteration')).body.error.code, 'no_exam');
  assert.equal((await student.send('POST', '/api/invites')).body.error.code, 'no_exam');
  assert.deepEqual((await student.state()).me, nothing);
  for (const body of [
    { examId: 'sebi-grade-a', streamId: 'legal' },
    { examId: 'upsc', streamId: 'it' },
    { examId: { $gt: '' }, streamId: 'it' },
  ]) {
    assert.equal((await student.send('PUT', '/api/me/exam', body)).status, 400);
  }
  const chosen = await student.send('PUT', '/api/me/exam', { examId: 'sebi-grade-a', streamId: 'it' });
  assert.equal(chosen.body.user.streamId, 'it');
});

test('a topic can be marked and undone, and twice does no harm', async () => {
  const student = await newStudent(server);
  await Promise.all([student.finish('ds-array'), student.finish('ds-array'), student.finish('ds-array')]);
  await student.finish('ds-array', dayFromToday(-1));
  const user = await User.findOne({ username: student.username });
  const saved = await Progress.find({ userId: user._id });
  assert.equal(saved.length, 1);
  assert.equal(saved[0].day, today(), 'the first day is kept');
  assert.deepEqual((await student.state()).me.doneTopics, ['ds-array']);

  assert.equal((await student.undo('ds-array')).status, 200);
  assert.equal((await student.undo('ds-array')).status, 200);
  assert.deepEqual((await student.state()).me, nothing);
});

test('unknown topics, unknown items and wrong dates are refused', async () => {
  const student = await newStudent(server);
  assert.equal((await student.finish('no-such-topic')).status, 404);
  assert.equal((await student.send('PUT', '/api/daily/chess', { day: today() })).status, 404);
  for (const day of ['2020-01-01', '2026-02-31', 'today', { $gt: '' }, null, dayFromToday(3)]) {
    assert.equal((await student.finish('ds-array', day)).status, 400, String(day));
  }
  assert.equal((await student.send('GET', '/api/state')).status, 400);
  assert.equal((await student.send('GET', '/api/state?day[$gt]=')).status, 400);
  assert.equal((await student.send('DELETE', '/api/daily/quant')).status, 400);
  assert.equal(await Progress.countDocuments({ topicId: 'no-such-topic' }), 0);
});

test('daily practice starts empty on a new day, and counts as a study day', async () => {
  const student = await newStudent(server);
  const [yesterday, now] = [dayFromToday(-1), today()];
  await student.send('PUT', '/api/daily/quant', { day: yesterday });
  await student.send('PUT', '/api/daily/quant', { day: yesterday });
  assert.deepEqual((await student.state(yesterday)).me.daily, ['quant']);
  assert.deepEqual((await student.state(now)).me.daily, []);

  await student.send('PUT', '/api/daily/english', { day: now });
  await student.finish('ds-array', now);
  const { me } = await student.state(now);
  assert.deepEqual(me.daily, ['english']);
  assert.deepEqual(me.studyDays, [yesterday, now]);

  await student.send('DELETE', `/api/daily/quant?day=${yesterday}`);
  assert.deepEqual((await student.state(now)).me.studyDays, [now]);
  const user = await User.findOne({ username: student.username });
  assert.equal(await DailyPractice.countDocuments({ userId: user._id }), 1);
});

test('a student can change only their own progress, even when naming another student', async () => {
  const [asha, ravi] = await newPair(server);
  const target = await User.findOne({ username: ravi.username });
  await ravi.finish('oop-inheritance');
  await asha.send('PUT', '/api/progress/ds-stack', { day: today(), userId: target.id, username: ravi.username });
  await asha.undo('oop-inheritance');
  assert.deepEqual((await ravi.state()).me.doneTopics, ['oop-inheritance']);
  assert.deepEqual((await asha.state()).me.doneTopics, ['ds-stack']);
});

test('the topic ids of the first version still exist, so saved progress is never lost', async () => {
  const { body } = await server.call('GET', '/api/exams');
  const ids = new Set(body.exams[0].streams[0].steps.flatMap((step) => step.topics.map((topic) => topic.id)));
  const firstVersion = { prog: 8, oop: 6, ds: 11, str: 4, algo: 11, db: 10, sql: 9, analytics: 11, dw: 8, net: 7, sec: 7, shell: 7 };
  for (const [prefix, count] of Object.entries(firstVersion)) {
    assert.equal([...ids].filter((id) => id.startsWith(`${prefix}-`)).length, count, prefix);
  }
  assert.ok(ids.has('prog-iteration') && ids.has('db-indexing-with-b-and-bplus-trees') && ids.has('shell-return'));
});

test('basic chapters come before the chapters that need them', async () => {
  const { body } = await server.call('GET', '/api/exams');
  const order = body.exams[0].streams[0].steps.flatMap((step) => step.topics.map((topic) => topic.id));
  assert.equal(order[0], 'quant-number-system');
  const isBefore = (first, later) => assert.ok(order.indexOf(first) >= 0 && order.indexOf(first) < order.indexOf(later), `${first} < ${later}`);
  for (const basic of ['quant-percentage', 'quant-ratio-proportion-and-partnership', 'quant-averages']) {
    isBefore(basic, 'quant-data-interpretation');
  }
  isBefore('reason-order-and-ranking', 'reason-puzzles');
  isBefore('eng-vocabulary', 'eng-reading-comprehension');
  isBefore('ga-financial-sector-basics', 'ga-financial-and-economic-news');
});
