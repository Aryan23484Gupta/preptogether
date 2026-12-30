import { addDays } from '../middleware/validate.js';

// The rules for revisions, streaks, weeks and the study plan. No database here.

// Days from finishing to the first revision, and then from each revision to the next one.
// A student who is always on time revises 1, 7 and 30 days after finishing.
// A late revision moves the next ones, so two never come close together.
const REVISION_GAPS = [1, 6, 23];
export const REVISION_COUNT = REVISION_GAPS.length;

const toTime = (day) => Date.parse(`${day}T00:00:00Z`);
export const daysBetween = (from, to) => Math.round((toTime(to) - toTime(from)) / (24 * 60 * 60 * 1000));

export function mondayOf(day) {
  return addDays(day, -((new Date(toTime(day)).getUTCDay() + 6) % 7));
}

// The topics to revise on this day, the longest waiting first. A topic that was
// already revised today stays in the list, so the student can see and undo it.
export function revisionsFor(finished, day) {
  return finished
    .map(({ topicId, day: finishedDay, revisedDays = [] }) => {
      const before = revisedDays.filter((d) => d !== day);
      if (before.length >= REVISION_COUNT) return null;
      const due = addDays(before.at(-1) ?? finishedDay, REVISION_GAPS[before.length]);
      return { topicId, round: before.length + 1, due };
    })
    .filter((item) => item && item.due <= day)
    .sort((a, b) => a.due.localeCompare(b.due))
    .map(({ topicId, round }) => ({ topicId, round }));
}

// Study days in a row. Today does not break the streak before it is over.
export function streakOf(studyDays, day) {
  const days = new Set(studyDays);
  // A partner's calendar can already be one day ahead.
  let current = [addDays(day, 1), day, addDays(day, -1)].find((d) => days.has(d));
  let count = 0;
  while (current && days.has(current)) {
    count += 1;
    current = addDays(current, -1);
  }
  return count;
}

// How the student stands against the plan. The plan spreads the topics evenly over the days.
export function readPlan(plan, { total, done, doneToday, day }) {
  if (!plan) return null;
  const { startDay, targetDay, startDone } = plan;
  const daysLeft = daysBetween(day, targetDay) + 1; // today counts too
  if (daysLeft < 1) return { targetDay, daysLeft: 0, todayGoal: 0, behind: total - done, ahead: 0 };

  const planDays = daysBetween(startDay, targetDay) + 1;
  const daysPassed = Math.max(0, daysBetween(startDay, day));
  const planned = (days) => startDone + ((total - startDone) * days) / planDays;
  return {
    targetDay,
    daysLeft,
    todayGoal: Math.ceil((total - (done - doneToday)) / daysLeft),
    behind: Math.max(0, Math.floor(planned(daysPassed)) - done),
    ahead: Math.max(0, done - Math.ceil(planned(daysPassed + 1))),
  };
}
