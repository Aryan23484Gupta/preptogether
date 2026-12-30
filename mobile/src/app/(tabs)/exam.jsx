import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { Page } from '../../components/Page.jsx';
import { PaperFacts } from '../../components/PaperSummary.jsx';
import { T } from '../../components/Text.jsx';
import { paperName } from '../../context/progress.js';
import { useStudy } from '../../context/StudyContext.jsx';
import { colors } from '../../theme.js';

export default function ExamDetails() {
  const { exam, stream, partner } = useStudy();
  const { notice, facts, phases, rules } = stream.details;

  return (
    <Page title={exam.name} lead={`${stream.name} stream`}>
      <View style={styles.notice}><T kind="medium" color="#FFFFFF">{notice}</T></View>
      <View style={styles.facts}>
        {facts.map((fact) => (
          <View key={fact.label} style={styles.fact}>
            <T kind="muted">{fact.label}</T>
            <T kind="h2">{fact.value}</T>
          </View>
        ))}
      </View>
      {phases.map((phase) => (
        <Card key={phase.name} title={phase.name}>
          <T kind="muted">{phase.role}</T>
          {phase.papers.map((id) => stream.papers.find((paper) => paper.id === id)).map((paper) => (
            <View key={paper.id} style={styles.paper}>
              <T kind="h3">{paper.name}</T>
              <T>{paper.subjects}</T>
              <PaperFacts paper={paper} />
              <Button
                kind="link"
                accessibilityLabel={`Topics and marks of ${paperName(paper)}`}
                onPress={() => router.navigate({ pathname: '/path', params: { paper: paper.id } })}
              >
                See topics and marks
              </Button>
            </View>
          ))}
          <T>{phase.rule}</T>
        </Card>
      ))}
      {rules.map((rule) => <T key={rule} kind="medium">{rule}</T>)}
      {stream.guide && (
        <Card title="Where the syllabus and marks come from">
          {stream.guide.sources.map((source) => <T key={source}>• {source}</T>)}
        </Card>
      )}
      {!partner && <Button kind="quiet" to="/exams">Change exam</Button>}
    </Page>
  );
}

const styles = StyleSheet.create({
  notice: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 14, backgroundColor: colors.ink },
  facts: { flexDirection: 'row', gap: 16 },
  fact: { flexShrink: 1, flexGrow: 1 },
  paper: { gap: 2, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.line },
});
