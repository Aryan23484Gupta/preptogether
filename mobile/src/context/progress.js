// Small calculations on the syllabus. They work for any exam in exams.json.

export const allTopics = (stream) =>
  stream.steps.flatMap((step, index) => step.topics.map((topic) => ({ ...topic, step, stepNumber: index + 1 })));

export const isInPaper = (step, paperId) => step.marks.some((mark) => mark.paper === paperId);

// The first unfinished topic in the study order, in the whole syllabus or in one paper.
export const nextTopic = (stream, done, paperId) =>
  allTopics(stream).find((topic) => !done.has(topic.id) && (!paperId || isInPaper(topic.step, paperId))) ?? null;

export const countDone = (topics, done) => topics.filter((topic) => done.has(topic.id)).length;

export function percent(count, total) {
  if (count >= total) return 100;
  return Math.min(99, Math.round((count / total) * 100));
}

export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export const paperName = (paper) => `${paper.phase} ${paper.name}`;

export const marksText = (stream, step) =>
  step.marks
    .map(({ marks, paper }) => `${marks} marks in ${paperName(stream.papers.find((p) => p.id === paper))}`)
    .join(' + ');

// How much a topic counts, from the questions of past papers. Null when nobody publishes this.
export function pastWeight(step, topic) {
  if (!topic.pastQuestions) return null;
  const years = Object.keys(topic.pastQuestions);
  const share =
    years.reduce((sum, year) => {
      const all = step.topics.reduce((count, t) => count + t.pastQuestions[year], 0);
      return sum + topic.pastQuestions[year] / all;
    }, 0) / years.length;
  return { years, marks: share * step.marks[0].marks };
}
