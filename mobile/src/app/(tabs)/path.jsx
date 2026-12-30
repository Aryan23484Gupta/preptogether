import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../components/Button.jsx';
import { Chips } from '../../components/Chips.jsx';
import { Field } from '../../components/Field.jsx';
import { Page } from '../../components/Page.jsx';
import { PaperSummary } from '../../components/PaperSummary.jsx';
import { StepCard } from '../../components/StepCard.jsx';
import { T } from '../../components/Text.jsx';
import { allTopics, countDone, isInPaper, nextTopic, plural } from '../../context/progress.js';
import { useStudy } from '../../context/StudyContext.jsx';
import { colors } from '../../theme.js';

export default function StudyPath() {
  const { stream, me, partner } = useStudy();
  const params = useLocalSearchParams();
  const paper = stream.papers.find((p) => p.id === params.paper) ?? null;
  const [query, setQuery] = useState('');
  // `done` is a copy, so a topic does not jump away at the moment it is tapped.
  const [filter, setFilter] = useState({ id: 'all', done: me.done });
  const next = nextTopic(stream, me.done, paper?.id);
  const [open, setOpen] = useState(() => new Set(next ? [next.step.id] : []));

  const topics = allTopics(stream);
  const words = query.trim().toLowerCase();
  const matches = {
    all: () => true,
    open: (topic) => !filter.done.has(topic.id),
    high: (topic) => topic.priority === 'high',
    partner: (topic) => partner?.done.has(topic.id) && !filter.done.has(topic.id),
  };
  const isShown = (step) => (topic) =>
    matches[filter.id](topic) &&
    (!words || [step.name, topic.name, ...(topic.covers ?? [])].some((text) => text.toLowerCase().includes(words)));
  const steps = stream.steps
    .map((step, index) => ({ step, number: index + 1, shown: step.topics.filter(isShown(step)) }))
    .filter(({ step, shown }) => shown.length > 0 && (!paper || isInPaper(step, paper.id)));
  const shownCount = steps.reduce((sum, { shown }) => sum + shown.length, 0);
  const isNarrowed = Boolean(words) || filter.id !== 'all';

  const toggle = (id) => {
    const copy = new Set(open);
    if (!copy.delete(id)) copy.add(id);
    setOpen(copy);
  };
  const reset = () => {
    setQuery('');
    setFilter({ id: 'all', done: me.done });
  };

  return (
    <Page title="Study path" lead={`${topics.length} topics from ${stream.papers.length} papers, in the order to study them. You finished ${countDone(topics, me.done)}.`}>
      <Button kind="quiet" to="/difficult">Difficult topics ({me.difficult.size})</Button>
      <Chips
        value={paper?.id ?? 'order'}
        onChange={(id) => {
          router.setParams({ paper: id === 'order' ? undefined : id });
          reset();
        }}
        options={[{ id: 'order', label: 'All papers' }, ...stream.papers.map((p) => ({ id: p.id, label: p.shortTitle }))]}
      />
      {paper && <PaperSummary paper={paper} />}

      <Field label="Search topics" placeholder="For example: joins" value={query} onChangeText={setQuery} autoCorrect={false} autoCapitalize="none" returnKeyType="search" />
      <Chips
        value={filter.id}
        onChange={(id) => setFilter({ id, done: me.done })}
        options={[
          { id: 'all', label: 'All' },
          { id: 'open', label: 'Not done' },
          { id: 'high', label: 'High priority' },
          ...(partner ? [{ id: 'partner', label: `${partner.name} did, I did not` }] : []),
        ]}
      />
      {isNarrowed && <T kind="bold" accessibilityLiveRegion="polite">{plural(shownCount, 'topic')} found</T>}
      {steps.length === 0 && (
        <>
          <T>No topic fits. Try another word or another filter.</T>
          <Button kind="quiet" onPress={reset}>Show all topics</Button>
        </>
      )}

      {steps.map(({ step, number, shown }, index) => [
        !paper && step.section !== steps[index - 1]?.step.section && <SectionHead key={step.section} name={step.section} />,
        <StepCard
          key={step.id}
          step={step}
          number={number}
          shown={shown}
          isNext={next?.step.id === step.id}
          isOpen={Boolean(words) || open.has(step.id)}
          onToggle={() => toggle(step.id)}
        />,
      ])}
    </Page>
  );
}

// The name of a paper and how much of it is done, also while a search or filter is on.
function SectionHead({ name }) {
  const { stream, me } = useStudy();
  const topics = stream.steps.filter((step) => step.section === name).flatMap((step) => step.topics);
  const count = countDone(topics, me.done);
  return (
    <View style={styles.section}>
      <T kind="h2">{name}</T>
      <T kind="muted">{count} of {topics.length} topics done</T>
      <View style={styles.bar}><View style={[styles.fill, { width: `${(count / topics.length) * 100}%` }]} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 4, marginTop: 8 },
  bar: { height: 8, marginTop: 4, borderRadius: 4, overflow: 'hidden', backgroundColor: '#CDD6F2' },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.me },
});
