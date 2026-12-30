import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Bubble } from '../components/Bubble.jsx';
import { Card } from '../components/Card.jsx';
import { ErrorText } from '../components/Field.jsx';
import { Page } from '../components/Page.jsx';
import { T } from '../components/Text.jsx';
import { useSubmit } from '../components/useSubmit.js';
import { useStudy } from '../context/StudyContext.jsx';
import { colors } from '../theme.js';

export default function ChooseExam() {
  const { exams, user, stream: chosen, chooseExam } = useStudy();
  const { submit, isBusy, error } = useSubmit(async (examId, streamId) => {
    await chooseExam(examId, streamId);
    router.dismissTo('/');
  });

  return (
    <Page title="Choose your exam" lead="You and your study partner prepare for the same exam and stream." hasBack={Boolean(chosen)} hasAccountLink={!chosen}>
      <ErrorText>{error}</ErrorText>
      {exams.map((exam) => (
        <Card key={exam.id} title={exam.name} aside={exam.status === 'soon' ? 'Coming later' : null}>
          <T kind="muted">{exam.about}</T>
          {exam.streams.map((stream) => {
            const isMine = user.examId === exam.id && user.streamId === stream.id;
            const isOpen = exam.status === 'open' && stream.status === 'open';
            return isOpen ? (
              <Pressable
                key={stream.id}
                accessibilityRole="button"
                aria-selected={isMine}
                accessibilityLabel={stream.name}
                disabled={isBusy}
                onPress={() => submit(exam.id, stream.id)}
                style={styles.choice}
              >
                <Bubble size={22} isFilled={isMine} />
                <T kind="bold" style={styles.name}>{stream.name}</T>
                <View style={styles.go}><T kind="bold" color="#FFFFFF">{isMine ? 'Your exam' : 'Start'}</T></View>
              </Pressable>
            ) : (
              <View key={stream.id} style={styles.choice}>
                <Bubble size={22} who="nobody" />
                <T kind="muted" style={styles.name}>{stream.name}</T>
                <T kind="small">Coming later</T>
              </View>
            );
          })}
        </Card>
      ))}
      {!chosen && (
        <T kind="medium" color={colors.me} accessibilityRole="link" onPress={() => router.push('/join')} style={styles.code}>
          Did a friend send you a code? Enter it here.
        </T>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  choice: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, borderTopWidth: 1, borderTopColor: colors.line },
  name: { flex: 1 },
  go: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.me },
  code: { paddingVertical: 12, textAlign: 'center', textDecorationLine: 'underline' },
});
