import { StyleSheet, View } from 'react-native';
import { countDone } from '../context/progress.js';
import { colors } from '../theme.js';
import { BubbleRow } from './Bubble.jsx';
import { T } from './Text.jsx';

const NOTHING = new Set();

// The whole syllabus on one sheet: my circles on the left, my partner's on the right.
export function AnswerSheet({ steps, mine, partner }) {
  const describe = (step, name, done) => `${step.name}. ${name}: ${countDone(step.topics, done)} of ${step.topics.length}`;
  return (
    <View>
      {steps.map((step, index) => (
        <View key={step.id} style={styles.row}>
          <View style={[styles.mark, { left: -16 }]} />
          <BubbleRow topics={step.topics} done={mine} who="me" size={10} align="flex-end" label={describe(step, 'You', mine)} />
          <T kind="smallBold" color={colors.softInk} style={styles.number}>{index + 1}</T>
          <BubbleRow
            topics={step.topics}
            done={partner?.done ?? NOTHING}
            who={partner ? 'partner' : 'nobody'}
            size={10}
            label={partner ? describe(step, partner.name, partner.done) : undefined}
          />
          <View style={[styles.mark, { right: -16 }]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 26, paddingVertical: 2 },
  number: { width: 28, textAlign: 'center' },
  mark: { position: 'absolute', top: '50%', width: 8, height: 5, backgroundColor: colors.ink },
});
