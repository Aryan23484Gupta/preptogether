import { router } from 'expo-router';
import { useState } from 'react';
import { Button } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { Page } from '../components/Page.jsx';
import { T } from '../components/Text.jsx';
import { TopicList } from '../components/TopicList.jsx';
import { plural } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';

// Every topic that the student marked as difficult, in study order.
export default function Difficult() {
  const { stream, me } = useStudy();
  // A copy, so a topic does not jump away when its mark is removed. The next visit hides it.
  const [atOpen] = useState(me.difficult);
  const steps = stream.steps
    .map((step) => ({ step, shown: step.topics.filter((topic) => atOpen.has(topic.id) || me.difficult.has(topic.id)) }))
    .filter(({ shown }) => shown.length > 0);

  return (
    <Page title="Difficult topics" lead={steps.length > 0 ? `${plural(me.difficult.size, 'topic')} to study again before the exam. Only you see this list.` : null} hasBack>
      {steps.length === 0 && (
        <Card title="No difficult topics yet">
          <T>In the study path, press the arrow next to a topic. Then press “Mark as difficult”. The topic will be in this list.</T>
          <Button onPress={() => router.dismissTo('/path')}>Open the study path</Button>
        </Card>
      )}
      {steps.map(({ step, shown }) => (
        <Card key={step.id} title={step.name} style={{ gap: 4 }}>
          <TopicList step={step} shown={shown} />
        </Card>
      ))}
    </Page>
  );
}
