import { findOpenStream } from '../data/exams.js';
import { DailyPractice, DifficultTopic, Group, Invite, Progress, User } from '../models/index.js';
import { addDays, readDay } from '../middleware/validate.js';
import { publicUser } from './publicUser.js';
import { mondayOf, readPlan, revisionsFor, streakOf } from './studyRules.js';

const STUDY_DAYS_SHOWN = 14;

export async function getState(req, res) {
  const day = readDay(req.query.day);
  const { user } = req;
  const { examId, streamId } = user;
  const stream = findOpenStream(examId, streamId);

  const [group, invite] = await Promise.all([
    Group.findOne({ members: user._id }),
    Invite.findOne({ userId: user._id, expiresAt: { $gt: new Date() } }),
  ]);
  const partnerId = group?.members.find((id) => !id.equals(user._id));

  const [mine, daily, difficult, partner] = await Promise.all([
    readStudy(user._id, user, stream, day),
    stream ? DailyPractice.find({ userId: user._id, examId, streamId, day }) : [],
    stream ? DifficultTopic.find({ userId: user._id, examId, streamId }) : [],
    partnerId ? readPartner(partnerId, user, stream, day) : null,
  ]);

  const { finished, week, ...shown } = mine;
  const idsOf = (list) => list.map((item) => item.topicId);
  const doneToday = finished.filter((topic) => topic.day === day);
  res.json({
    day,
    user: publicUser(user),
    me: {
      ...shown,
      doneToday: idsOf(doneToday),
      doneThisWeek: idsOf(week),
      daily: daily.map((item) => item.itemId),
      difficult: idsOf(difficult),
      toRevise: revisionsFor(finished, day),
      revised: idsOf(finished.filter((topic) => topic.revisedDays?.includes(day))),
    },
    plan: stream
      ? readPlan(user.plan, { total: stream.topicIds.size, done: finished.length, doneToday: doneToday.length, day })
      : null,
    partner,
    weeklyGoal: partner ? group.weeklyGoal ?? null : null,
    invite: invite && !partner ? { code: invite.code, expiresAt: invite.expiresAt } : null,
  });
}

// A partner sees only these: name, finished topics and study days, also as counts for the week.
async function readPartner(partnerId, exam, stream, day) {
  const [user, study] = await Promise.all([User.findById(partnerId), readStudy(partnerId, exam, stream, day)]);
  if (!user) return null;
  const { doneTopics, studyDays, streak, week, lastWeek } = study;
  return { name: user.name, doneTopics, studyDays, streak, thisWeek: week.length, lastWeek };
}

async function readStudy(userId, { examId, streamId }, stream, day) {
  if (!stream) return { doneTopics: [], studyDays: [], streak: 0, lastWeek: 0, finished: [], week: [] };

  const filter = { userId, examId, streamId };
  const [saved, practiceDays] = await Promise.all([
    Progress.find(filter).lean(),
    DailyPractice.distinct('day', filter),
  ]);
  const studyDays = [
    ...new Set([...saved.flatMap((topic) => [topic.day, ...(topic.revisedDays ?? [])]), ...practiceDays]),
  ].sort();
  const finished = saved.filter((topic) => stream.topicIds.has(topic.topicId));
  const monday = mondayOf(day);
  const between = (from, to) => finished.filter((topic) => topic.day >= from && topic.day < to);

  return {
    doneTopics: finished.map((topic) => topic.topicId),
    // The partner's calendar can already be one day ahead.
    studyDays: studyDays.filter((d) => d > addDays(day, -STUDY_DAYS_SHOWN) && d <= addDays(day, 1)),
    streak: streakOf(studyDays, day),
    lastWeek: between(addDays(monday, -7), monday).length,
    finished,
    week: between(monday, addDays(monday, 7)),
  };
}
