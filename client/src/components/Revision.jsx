import { useState } from 'react';
import { allTopics } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';
import { Button } from './Button.jsx';
import { Card } from './Card.jsx';
import { MarkRow } from './MarkRow.jsx';

const SHOWN_AT_FIRST = 5;

// Finished topics that come back today. Shows nothing when there are none.
export function Revision() {
  const { stream, me, toggleRevision } = useStudy();
  const [showAll, setShowAll] = useState(false);
  const byId = new Map(allTopics(stream).map((topic) => [topic.id, topic]));
  const items = me.toRevise.filter((item) => byId.has(item.topicId));
  if (items.length === 0) return null;

  const shown = showAll ? items : items.slice(0, SHOWN_AT_FIRST);
  const revisedCount = items.filter((item) => me.revised.has(item.topicId)).length;

  return (
    <Card title="Revise today" aside={<span className="muted">{revisedCount} of {items.length}</span>} className="card--revision">
      <p className="muted">Finished topics come back after 1, 7 and 30 days, so you do not forget them.</p>
      <ul className="marks">
        {shown.map(({ topicId, round }) => {
          const topic = byId.get(topicId);
          return (
            <MarkRow
              key={topicId}
              name={topic.name}
              detail={`${topic.step.name}, revision ${round} of 3`}
              isDone={me.revised.has(topicId)}
              onToggle={() => toggleRevision(topic)}
            />
          );
        })}
      </ul>
      {shown.length < items.length && (
        <Button kind="quiet" onClick={() => setShowAll(true)}>Show {items.length - shown.length} more</Button>
      )}
    </Card>
  );
}
