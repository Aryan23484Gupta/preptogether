import { StyleSheet, View } from 'react-native';
import { useStudy } from '../context/StudyContext.jsx';
import { colors, fonts, shadow } from '../theme.js';
import { T } from './Text.jsx';

// Three numbers that answer "how is my day going?" at one look.
export function DayOverview() {
  const { day, me, plan } = useStudy();
  const goal = plan?.daysLeft ? plan.todayGoal : null;
  const toRevise = me.toRevise.length;
  const revised = me.toRevise.filter((item) => me.revised.has(item.topicId)).length;

  return (
    <View style={styles.row}>
      <Tile count={me.doneToday} of={goal} label={goal ? 'topics today' : me.doneToday === 1 ? 'topic done today' : 'topics done today'} />
      <Tile count={revised} of={toRevise} label={toRevise ? 'revised today' : 'to revise today'} />
      <Tile count={me.streak} label={me.streak > 0 && !me.studyDays.has(day) ? 'day streak, study today to keep it' : 'day streak'} />
    </View>
  );
}

function Tile({ count, of, label }) {
  return (
    <View style={styles.tile} accessible>
      <T style={styles.number}>{count}{of ? <T style={styles.of}> of {of}</T> : null}</T>
      <T kind="small" style={styles.label}>{label}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  tile: { flex: 1, gap: 2, paddingHorizontal: 12, paddingVertical: 14, borderRadius: 18, backgroundColor: colors.card, ...shadow },
  number: { color: colors.me, fontFamily: fonts.heading, fontSize: 30, lineHeight: 36 },
  of: { color: colors.me, fontFamily: fonts.title, fontSize: 17 },
  label: { lineHeight: 19 },
});
