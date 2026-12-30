import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { countDone, paperName, percent } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';
import { colors } from '../theme.js';
import { Card } from './Card.jsx';
import { T } from './Text.jsx';

export const PaperFacts = ({ paper }) => (
  <T>
    <T kind="bold">{paper.marks}</T> marks, <T kind="bold">{paper.minutes}</T> minutes, pass <T kind="bold">{paper.passPercent}%</T>
  </T>
);

// The marks of one paper. A longer bar means more marks, and the blue part is what I finished.
export function PaperSummary({ paper }) {
  const { stream, me } = useStudy();
  const rows = stream.steps
    .map((step) => ({ step, marks: step.marks.find((mark) => mark.paper === paper.id)?.marks }))
    .filter((row) => row.marks)
    .sort((a, b) => b.marks - a.marks);

  return (
    <Card title={`${paperName(paper)}: ${paper.title}`}>
      <T kind="muted">{paper.counts}</T>
      <PaperFacts paper={paper} />
      {rows.map(({ step, marks }) => {
        const done = percent(countDone(step.topics, me.done), step.topics.length);
        return (
          <Pressable
            key={step.id}
            accessibilityRole="link"
            accessibilityLabel={`${step.name}, ${marks} marks, ${done} percent finished`}
            onPress={() => router.push(`/step/${step.id}`)}
            style={styles.row}
          >
            <View style={styles.line}>
              <T kind="medium" style={styles.name}>{step.name}</T>
              <T kind="bold">{marks} marks</T>
            </View>
            <View style={styles.line}>
              <View style={styles.name}>
                <View style={[styles.track, { width: `${(marks / rows[0].marks) * 100}%` }]}>
                  <View style={[styles.done, { width: `${done}%` }]} />
                </View>
              </View>
              <T kind="small" style={styles.percent}>{done}%</T>
            </View>
          </Pressable>
        );
      })}
      <T kind="small">Bar length shows the marks. The blue part is what you finished. Tap a subject to open it.</T>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, justifyContent: 'center' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { flex: 1 },
  track: { height: 12, borderRadius: 4, backgroundColor: '#B9C5F1', overflow: 'hidden' },
  done: { height: '100%', backgroundColor: colors.me },
  percent: { width: 44, textAlign: 'right' },
});
