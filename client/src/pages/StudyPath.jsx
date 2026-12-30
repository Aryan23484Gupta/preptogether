import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button, ButtonLink } from '../components/Button.jsx';
import { Page } from '../components/Page.jsx';
import { PaperSummary } from '../components/PaperSummary.jsx';
import { StepCard } from '../components/StepCard.jsx';
import { Tabs } from '../components/Tabs.jsx';
import { allTopics, countDone, isInPaper, nextTopic, paperName, plural } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';

export function StudyPath() {
  const { stream, me, partner } = useStudy();
  const [params, setParams] = useSearchParams();
  const paper = stream.papers.find((p) => p.id === params.get('paper')) ?? null;
  const [query, setQuery] = useState('');
  // `done` is a copy, so a topic does not jump away at the moment it is tapped.
  const [filter, setFilter] = useState({ id: 'all', done: me.done });
  const next = nextTopic(stream, me.done, paper?.id);
  const [open, setOpen] = useState(() => new Set(next ? [next.step.id] : []));
  const [scrollTo, setScrollTo] = useState(null);

  useEffect(() => {
    if (!scrollTo) return;
    document.getElementById(`step-${scrollTo}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    setScrollTo(null);
  }, [scrollTo]);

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
  const sections = paper ? [null] : [...new Set(steps.map(({ step }) => step.section))];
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
      <ButtonLink kind="quiet" to="/difficult">Difficult topics ({me.difficult.size})</ButtonLink>
      <Tabs
        label="Choose a paper"
        value={paper?.id ?? 'order'}
        onChange={(id) => {
          setParams(id === 'order' ? {} : { paper: id }, { replace: true });
          reset();
        }}
        options={[
          { id: 'order', label: 'Study order', detail: 'All papers' },
          ...stream.papers.map((p) => ({ id: p.id, label: p.title, detail: paperName(p) })),
        ]}
      />

      {paper && (
        <PaperSummary
          paper={paper}
          onPick={(id) => {
            reset();
            setOpen(new Set([...open, id]));
            setScrollTo(id);
          }}
        />
      )}

      <div className="tools">
        <label className="search">
          <span className="sr-only">Search topics</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          <input type="search" placeholder="Search, for example: joins" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <Tabs
          kind="chips"
          label="Show"
          value={filter.id}
          onChange={(id) => setFilter({ id, done: me.done })}
          options={[
            { id: 'all', label: 'All' },
            { id: 'open', label: 'Not done' },
            { id: 'high', label: 'High priority' },
            ...(partner ? [{ id: 'partner', label: `${partner.name} did, I did not` }] : []),
          ]}
        />
      </div>
      <p className={isNarrowed ? 'found' : 'sr-only'} role="status">{isNarrowed ? `${plural(shownCount, 'topic')} found` : ''}</p>

      {steps.length === 0 && (
        <div className="empty">
          <p>No topic fits. Try another word or another filter.</p>
          <Button kind="quiet" onClick={reset}>Show all topics</Button>
        </div>
      )}
      {sections.map((section) => (
        <section key={section ?? 'paper'} className="path-section">
          {section && <SectionHead name={section} />}
          <ol className="steps">
            {steps
              .filter(({ step }) => !section || step.section === section)
              .map(({ step, number, shown }) => (
                <StepCard
                  key={step.id}
                  step={step}
                  number={number}
                  shown={shown}
                  isNext={next?.step.id === step.id}
                  isOpen={Boolean(words) || open.has(step.id)}
                  onToggle={() => toggle(step.id)}
                />
              ))}
          </ol>
        </section>
      ))}
    </Page>
  );
}

// The name of a paper and how much of it is done, also while a search or filter is on.
function SectionHead({ name }) {
  const { stream, me } = useStudy();
  const topics = stream.steps.filter((step) => step.section === name).flatMap((step) => step.topics);
  const count = countDone(topics, me.done);
  return (
    <header className="path-section__head">
      <h2>{name}</h2>
      <span className="muted">{count} of {topics.length} topics done</span>
      <span className="bar" aria-hidden="true"><span style={{ width: `${(count / topics.length) * 100}%` }} /></span>
    </header>
  );
}
