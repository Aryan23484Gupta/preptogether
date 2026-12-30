import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { pastWeight, plural } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';
import { colors } from '../theme.js';
import { Bubble, LargeBubble } from './Bubble.jsx';
import { Button } from './Button.jsx';
import { Icon } from './Icon.jsx';
import { Priority } from './Priority.jsx';
import { T } from './Text.jsx';

// The topics of one step. `shown` can hide some of them, for a search or a filter.
export function TopicList({ step, shown = step.topics }) {
  return shown.map((topic, index) => (
    <TopicRow key={topic.id} step={step} topic={topic} number={step.topics.indexOf(topic) + 1} isFirst={index === 0} />
  ));
}

const roundMarks = (marks) => (marks < 1 ? 1 : Math.round(marks));

function TopicRow({ step, topic, number, isFirst }) {
  const { me, partner, toggleTopic, toggleDifficult } = useStudy();
  const [isOpen, setIsOpen] = useState(false);
  const isDone = me.done.has(topic.id);
  const isDifficult = me.difficult.has(topic.id);
  const partnerDone = partner?.done.has(topic.id);
  const weight = pastWeight(step, topic);
  const partnerText = partner ? `, ${partner.name} ${partnerDone ? 'finished this' : 'has not finished this'}` : '';

  return (
    <View style={!isFirst && styles.line}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="checkbox"
          aria-checked={isDone}
          accessibilityLabel={`${topic.name}${isDifficult ? ', difficult' : ''}${partnerText}`}
          onPress={() => toggleTopic(topic)}
          style={styles.mark}
        >
          <LargeBubble isFilled={isDone} label={number} />
          <View style={styles.text}>
            <T kind="bold" style={styles.name}>{topic.name}</T>
            <View style={styles.meta}>
              {isDifficult && <View style={styles.tag}><T kind="smallBold">Difficult</T></View>}
              {topic.priority && <Priority level={topic.priority} />}
              {weight && <T kind="small">{weight.marks > 0 ? `about ${plural(roundMarks(weight.marks), 'mark')}` : 'not in recent papers'}</T>}
            </View>
          </View>
          {partner && <Bubble who="partner" size={22} isFilled={partnerDone} />}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          aria-expanded={isOpen}
          accessibilityLabel={`What to study in ${topic.name}`}
          onPress={() => setIsOpen(!isOpen)}
          style={styles.more}
        >
          <Icon name={isOpen ? 'up' : 'down'} color={colors.softInk} />
        </Pressable>
      </View>
      {isOpen && (
        <View style={styles.details}>
          {topic.covers?.map((item) => <T key={item}>• {item}</T>)}
          {weight && (
            <T kind="small">Questions in past papers: {weight.years.map((year) => `${topic.pastQuestions[year]} in ${year}`).join(', ')}.</T>
          )}
          <Button kind="quiet" onPress={() => toggleDifficult(topic)}>{isDifficult ? 'Not difficult any more' : 'Mark as difficult'}</Button>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { borderTopWidth: 1, borderTopColor: colors.line },
  row: { flexDirection: 'row', alignItems: 'stretch' },
  mark: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 66, paddingVertical: 9 },
  text: { flex: 1 },
  name: { lineHeight: 23 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12 },
  tag: { paddingHorizontal: 8, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 8 },
  more: { width: 48, marginRight: -10, alignItems: 'center', justifyContent: 'center' },
  details: { gap: 6, marginBottom: 14, marginLeft: 48, padding: 14, borderRadius: 14, backgroundColor: colors.page },
});
