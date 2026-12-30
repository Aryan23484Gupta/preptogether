import { useState } from 'react';
import { View } from 'react-native';
import { allTopics } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';
import { Button } from './Button.jsx';
import { Card } from './Card.jsx';
import { MarkRow } from './MarkRow.jsx';
import { T } from './Text.jsx';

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
    <Card title="Revise today" aside={`${revisedCount} of ${items.length}`}>
      <T kind="muted">Finished topics come back after 1, 7 and 30 days, so you do not forget them.</T>
      <View>
        {shown.map(({ topicId, round }, index) => {
          const topic = byId.get(topicId);
          return (
            <MarkRow
              key={topicId}
              isFirst={index === 0}
              name={topic.name}
              detail={`${topic.step.name}, revision ${round} of 3`}
              isDone={me.revised.has(topicId)}
              onToggle={() => toggleRevision(topic)}
            />
          );
        })}
      </View>
      {shown.length < items.length && (
        <Button kind="quiet" onPress={() => setShowAll(true)}>Show {items.length - shown.length} more</Button>
      )}
    </Card>
  );
}
