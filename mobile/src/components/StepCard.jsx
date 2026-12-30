import { Pressable, StyleSheet, View } from 'react-native';
import { countDone, marksText } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';
import { colors } from '../theme.js';
import { BubbleRow } from './Bubble.jsx';
import { Icon } from './Icon.jsx';
import { T } from './Text.jsx';
import { TopicList } from './TopicList.jsx';

// One step of the study path. It opens in place, so topics can be marked without leaving the screen.
export function StepCard({ step, number, shown, isOpen, onToggle, isNext }) {
  const { stream, me } = useStudy();
  const count = countDone(step.topics, me.done);
  const isComplete = count === step.topics.length;

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={isOpen}
        accessibilityLabel={`Step ${number}: ${step.name}. ${count} of ${step.topics.length} topics done`}
        onPress={onToggle}
        style={styles.head}
      >
        <View style={[styles.number, isComplete && styles.complete]}>
          <T kind="h2" color={isComplete ? '#FFFFFF' : colors.me}>{number}</T>
        </View>
        <View style={styles.text}>
          <T kind="h3">{step.name}</T>
          {isNext && <View style={styles.badge}><T kind="smallBold" color="#FFFFFF">Study now</T></View>}
          <T kind="small">{marksText(stream, step)}</T>
          <View style={styles.progress}>
            <BubbleRow topics={step.topics} done={me.done} who="me" />
            <T kind="smallBold" color={colors.me}>{count}/{step.topics.length}</T>
          </View>
        </View>
        <Icon name={isOpen ? 'up' : 'down'} color={colors.softInk} />
      </Pressable>
      {isOpen && (
        <View style={styles.body}>
          <Why step={step} />
          <TopicList step={step} shown={shown} />
        </View>
      )}
    </View>
  );
}

export const Why = ({ step }) => (step.why ? <View style={styles.why}><T>{step.why}</T></View> : null);

const styles = StyleSheet.create({
  card: { borderRadius: 20, backgroundColor: colors.card },
  head: { flexDirection: 'row', gap: 12, padding: 16 },
  number: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.meTint },
  complete: { backgroundColor: colors.me },
  text: { flex: 1, gap: 3 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 12, backgroundColor: colors.ink },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  body: { paddingHorizontal: 16, paddingBottom: 8 },
  why: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 14, backgroundColor: colors.meTint },
});
