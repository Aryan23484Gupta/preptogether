import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { today } from './days.js';
import { plural } from './progress.js';

const REFRESH_MS = 10000; // a partner's progress is at most this old while the page is open
const TOKEN_KEY = 'study-partner-token';
const KNOWN_KEY = 'study-partner-has-account'; // this browser signed in before, so show "Log in" first

// What a student can tap. `lists` are the parts of `me` in the server's answer that hold the
// tapped ids. A tap that is `dated` belongs to one day.
const KINDS = {
  topic: { send: api.setTopic, lists: ['doneTopics', 'doneToday', 'doneThisWeek'] },
  difficult: { send: api.setDifficult, lists: ['difficult'] },
  daily: { send: api.setDaily, lists: ['daily'], dated: true },
  revision: { send: api.setRevision, lists: ['revised'], dated: true },
};

const applyTap = (ids, id, isOn) => (isOn ? [...ids.filter((other) => other !== id), id] : ids.filter((other) => other !== id));

const StudyContext = createContext(null);
export const useStudy = () => useContext(StudyContext);

export function StudyProvider({ children }) {
  const [token, setTokenState] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [exams, setExams] = useState(null);
  const [saved, setSavedState] = useState(null); // the last answer of GET /api/state
  const [taps, setTaps] = useState({}); // taps that are still being saved: key -> done or not
  const [day, setDay] = useState(today);
  const [isOnline, setIsOnline] = useState(true);
  const [notice, setNotice] = useState(null);
  const [guide, setGuide] = useState(null); // 'open' or 'closed' by the student, null: the server decides

  // The same values for code that runs after a wait.
  const tokenRef = useRef(token);
  const savedRef = useRef(null);
  const examsRef = useRef(null);
  const running = useRef(new Map());
  const changeCount = useRef(0);
  const lastRequest = useRef(0);

  const setSaved = useCallback((next) => {
    savedRef.current = next;
    setSavedState(next);
  }, []);

  const tell = useCallback((text, kind = 'info', undo = null) => setNotice({ text, kind, undo, id: Math.random() }), []);
  const clearNotice = useCallback(() => setNotice(null), []);

  const setToken = useCallback(
    (next) => {
      if (next) {
        localStorage.setItem(TOKEN_KEY, next);
        localStorage.setItem(KNOWN_KEY, '1');
      } else {
        localStorage.removeItem(TOKEN_KEY);
      }
      tokenRef.current = next;
      running.current.clear();
      setTaps({});
      setGuide(null);
      setSaved(null);
      setTokenState(next);
    },
    [setSaved],
  );

  // Handles the errors that mean the same thing everywhere. Returns true when it did.
  const handleSignedOut = useCallback(
    (error, usedToken) => {
      if (error.status !== 401) return false;
      if (usedToken === tokenRef.current) {
        setToken(null);
        tell('Please log in again.', 'error');
      }
      return true;
    },
    [setToken, tell],
  );

  const refresh = useCallback(async () => {
    const usedToken = tokenRef.current;
    if (!usedToken) return;
    const requestNumber = (lastRequest.current += 1);
    const changesBefore = changeCount.current;
    const askedDay = today();
    setDay(askedDay);
    try {
      const [state, examList] = await Promise.all([
        api.getState(usedToken, askedDay),
        examsRef.current ?? api.getExams().then((answer) => answer.exams),
      ]);
      setIsOnline(true);
      // Throw away an answer that is older than a tap, a newer request or a new sign-in.
      if (
        usedToken !== tokenRef.current ||
        requestNumber !== lastRequest.current ||
        changesBefore !== changeCount.current
      ) {
        return;
      }
      const before = savedRef.current;
      if (before && !before.partner && state.partner) {
        tell(`You and ${state.partner.name} now study together.`);
      } else if (before?.partner && !state.partner) {
        tell(`${before.partner.name} stopped studying together. Your own progress is safe.`);
      } else if (before?.partner && before.weeklyGoal !== state.weeklyGoal) {
        tell(
          state.weeklyGoal
            ? `Your weekly goal with ${state.partner.name} is now ${plural(state.weeklyGoal, 'topic')} each.`
            : `You and ${state.partner.name} have no weekly goal now.`,
        );
      }
      examsRef.current = examList;
      setExams(examList);
      setSaved(state);
    } catch (error) {
      if (handleSignedOut(error, usedToken)) return;
      setIsOnline(false);
      if (error.code === 'wrong_date') tell(error.message, 'error');
    }
  }, [handleSignedOut, setSaved, tell]);

  // Keep the partner's progress fresh, but only while the student looks at the page.
  useEffect(() => {
    if (!token) return undefined;
    refresh();
    const refreshIfVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    const goOffline = () => setIsOnline(false);
    const timer = setInterval(refreshIfVisible, REFRESH_MS);
    document.addEventListener('visibilitychange', refreshIfVisible);
    window.addEventListener('online', refreshIfVisible);
    window.addEventListener('offline', goOffline);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshIfVisible);
      window.removeEventListener('online', refreshIfVisible);
      window.removeEventListener('offline', goOffline);
    };
  }, [token, refresh]);

  // Signing in or out in another tab of the same browser.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === TOKEN_KEY && event.newValue !== tokenRef.current) setToken(event.newValue);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [setToken]);

  // Shows the tap at once, saves it, and takes it back if saving fails.
  const setMark = useCallback(
    async (kind, item, wanted) => {
      const usedToken = tokenRef.current;
      const tapDay = today();
      const { send, lists, dated } = KINDS[kind];
      const key = [kind, dated ? tapDay : '', item.id].join(':');
      setTaps((all) => ({ ...all, [key]: wanted }));

      // This circle is already being saved: the loop below will also save the newest tap.
      const current = running.current.get(key);
      if (current) {
        current.wanted = wanted;
        return;
      }

      const job = { wanted };
      running.current.set(key, job);
      try {
        let sent;
        do {
          sent = job.wanted;
          changeCount.current += 1;
          await send(usedToken, item.id, sent, tapDay);
          if (usedToken !== tokenRef.current) return;
          const state = savedRef.current;
          if (state && (!dated || state.day === tapDay)) {
            const changed = Object.fromEntries(lists.map((list) => [list, applyTap(state.me[list], item.id, sent)]));
            setSaved({ ...state, me: { ...state.me, ...changed } });
          }
        } while (job.wanted !== sent);
      } catch (error) {
        if (usedToken !== tokenRef.current || handleSignedOut(error, usedToken)) return;
        if (error.isNetwork) setIsOnline(false);
        tell(
          error.isNetwork
            ? `No internet. “${item.name}” was not saved. Try again when you are online.`
            : `“${item.name}” was not saved. ${error.message}`,
          'error',
        );
      } finally {
        if (running.current.get(key) === job) {
          running.current.delete(key);
          changeCount.current += 1;
          setTaps(({ [key]: _, ...rest }) => rest);
          refresh();
        }
      }
    },
    [handleSignedOut, refresh, setSaved, tell],
  );

  const actions = useMemo(() => {
    // Runs a call for the signed-in student. The page shows any error that is thrown.
    const call = async (work) => {
      const usedToken = tokenRef.current;
      try {
        return await work(usedToken);
      } catch (error) {
        handleSignedOut(error, usedToken);
        throw error;
      }
    };
    const saveThenRefresh = (work) =>
      call(async (t) => {
        await work(t);
        await refresh();
      });
    return {
      signUp: async (form) => setToken((await api.signUp(form)).token),
      signIn: async (form) => setToken((await api.signIn(form)).token),
      signOut: () => {
        const usedToken = tokenRef.current;
        setToken(null);
        api.signOut(usedToken).catch(() => {}); // without internet, this device is still signed out
      },
      chooseExam: (examId, streamId) =>
        call(async (t) => {
          const { user } = await api.chooseExam(t, examId, streamId);
          setSaved({ ...savedRef.current, user });
          await refresh();
        }),
      changeEmail: (email, password) =>
        call(async (t) => {
          const { user } = await api.changeEmail(t, email, password);
          setSaved({ ...savedRef.current, user });
          tell('Your email is saved. You can now log in with it.');
        }),
      changePassword: (password, newPassword) =>
        call(async (t) => {
          await api.changePassword(t, password, newPassword);
          tell('Your password is changed. Other devices are logged out.');
        }),
      deleteAccount: (password) =>
        call(async (t) => {
          await api.deleteAccount(t, password);
          setToken(null);
          localStorage.removeItem(KNOWN_KEY);
          tell('Your account is deleted.');
        }),
      openGuide: () => setGuide('open'),
      closeGuide: () => {
        setGuide('closed');
        api.finishGuide(tokenRef.current).catch(() => {}); // if this fails, the guide shows again next time
      },
      createInvite: () =>
        call(async (t) => {
          changeCount.current += 1;
          const { invite } = await api.createInvite(t);
          changeCount.current += 1;
          setSaved({ ...savedRef.current, invite });
        }),
      getInvite: (code) => call(async (t) => (await api.getInvite(t, code)).invite),
      joinInvite: (code) =>
        saveThenRefresh((t) => api.joinInvite(t, code)),
      savePlan: (targetDay) => saveThenRefresh((t) => api.savePlan(t, targetDay, today())),
      removePlan: () => saveThenRefresh(api.removePlan),
      saveGoal: (topics) => saveThenRefresh((t) => api.saveGoal(t, topics)),
      removeGoal: () => saveThenRefresh(api.removeGoal),
      stopPartner: () =>
        call(async (t) => {
          const name = savedRef.current?.partner?.name;
          changeCount.current += 1;
          await api.stopPartner(t);
          changeCount.current += 1;
          setSaved({ ...savedRef.current, partner: null, weeklyGoal: null, invite: null });
          tell(`You and ${name} stopped studying together. Your own progress is safe.`);
        }),
    };
  }, [handleSignedOut, refresh, setSaved, setToken, tell]);

  const value = useMemo(() => {
    const shared = { day, isOnline, notice, tell, clearNotice, refresh, ...actions };
    if (!token) return { ...shared, status: 'signed-out', hasAccount: Boolean(localStorage.getItem(KNOWN_KEY)) };
    if (!saved || !exams) return { ...shared, status: 'loading' };

    // The saved answer with the taps on top that are still being saved.
    const isToday = saved.day === day;
    const lists = { ...saved.me };
    if (!isToday) Object.assign(lists, { daily: [], revised: [], doneToday: [], toRevise: [] });
    for (const [key, isOn] of Object.entries(taps)) {
      const [kind, tapDay, id] = key.split(':');
      if (tapDay && tapDay !== day) continue;
      for (const list of KINDS[kind].lists) lists[list] = applyTap(lists[list], id, isOn);
    }
    const done = new Set(lists.doneTopics);
    const daily = new Set(lists.daily);
    const revised = new Set(lists.revised);
    const difficult = new Set(lists.difficult);
    const exam = exams.find((e) => e.id === saved.user.examId) ?? null;
    const stream = exam?.streams.find((s) => s.id === saved.user.streamId) ?? null;
    const { partner } = saved;
    return {
      ...shared,
      status: 'ready',
      exams,
      exam,
      stream,
      user: saved.user,
      invite: saved.invite,
      plan: saved.plan,
      weeklyGoal: saved.weeklyGoal,
      isGuideOpen: Boolean(stream) && (guide ? guide === 'open' : saved.user.showGuide === true),
      me: {
        done,
        daily,
        revised,
        difficult,
        toRevise: lists.toRevise.filter((item) => done.has(item.topicId)),
        doneToday: lists.doneToday.length,
        thisWeek: lists.doneThisWeek.length,
        lastWeek: saved.me.lastWeek,
        streak: saved.me.streak,
        studyDays: new Set(saved.me.studyDays),
      },
      partner: partner && {
        ...partner,
        done: new Set(partner.doneTopics),
        studyDays: new Set(partner.studyDays),
      },
      // `canUndo` is for a topic that leaves the screen when it is done.
      toggleTopic: (topic, { canUndo = false } = {}) => {
        const isDone = done.has(topic.id);
        const undo = () => setMark('topic', topic, false);
        const step = stream.steps.find((s) => s.topics.some((t) => t.id === topic.id));
        if (!isDone && step.topics.every((t) => t.id === topic.id || done.has(t.id))) {
          tell(`Step complete: ${step.name}. Well done!`, 'info', canUndo ? undo : null);
        } else if (!isDone && canUndo) {
          tell(`“${topic.name}” is done.`, 'info', undo);
        }
        return setMark('topic', topic, !isDone);
      },
      toggleRevision: (topic) => setMark('revision', topic, !revised.has(topic.id)),
      toggleDifficult: (topic) => setMark('difficult', topic, !difficult.has(topic.id)),
      toggleDaily: (item) => setMark('daily', item, !daily.has(item.id)),
    };
  }, [actions, clearNotice, day, exams, guide, isOnline, notice, refresh, saved, setMark, taps, tell, token]);

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}
