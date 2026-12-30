import { readFileSync } from 'node:fs';

const content = JSON.parse(readFileSync(new URL('./exams.json', import.meta.url), 'utf8'));

export const exams = content.exams;

// Fast lookups, and a check at start-up so a mistake in exams.json is found at once.
const streams = new Map();

for (const exam of exams) {
  for (const stream of exam.streams) {
    const key = `${exam.id}/${stream.id}`;
    if (streams.has(key)) throw new Error(`exams.json: the stream id "${key}" is used twice.`);

    const topicIds = new Set();
    const paperIds = new Set((stream.papers ?? []).map((paper) => paper.id));
    for (const step of stream.steps) {
      for (const { paper } of step.marks) {
        if (!paperIds.has(paper)) throw new Error(`exams.json: the step "${step.id}" uses the unknown paper "${paper}".`);
      }
      for (const topic of step.topics) {
        if (topicIds.has(topic.id)) {
          throw new Error(`exams.json: the topic id "${topic.id}" is used twice in "${key}".`);
        }
        topicIds.add(topic.id);
      }
    }
    const isOpen = exam.status === 'open' && stream.status === 'open';
    if (isOpen && topicIds.size === 0) throw new Error(`exams.json: "${key}" is open but has no topics.`);

    streams.set(key, {
      isOpen,
      topicIds,
      dailyIds: new Set((stream.dailyPractice ?? []).map((item) => item.id)),
    });
  }
}

export function findOpenStream(examId, streamId) {
  const stream = streams.get(`${examId}/${streamId}`);
  return stream?.isOpen ? stream : null;
}
