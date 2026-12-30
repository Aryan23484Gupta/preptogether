import { Navigate, Outlet, Route, Routes, useLocation, useSearchParams } from 'react-router';
import { Button } from './components/Button.jsx';
import { Guide } from './components/Guide.jsx';
import { Layout } from './components/Layout.jsx';
import { useStudy } from './context/StudyContext.jsx';
import { Account } from './pages/Account.jsx';
import { ChooseExam } from './pages/ChooseExam.jsx';
import { Difficult } from './pages/Difficult.jsx';
import { ExamDetails } from './pages/ExamDetails.jsx';
import { Invite } from './pages/Invite.jsx';
import { Join } from './pages/Join.jsx';
import { SignIn } from './pages/SignIn.jsx';
import { StepPage } from './pages/StepPage.jsx';
import { StudyPath } from './pages/StudyPath.jsx';
import { Today } from './pages/Today.jsx';
import { Together } from './pages/Together.jsx';
import { Welcome } from './pages/Welcome.jsx';

export function App() {
  const { status, isGuideOpen } = useStudy();
  const { pathname } = useLocation();
  return (
    <Layout>
      {status === 'loading' ? (
        <Loading />
      ) : (
        <Routes>
          <Route element={<SignedOutOnly />}>
            <Route path="/welcome" element={<Welcome />} />
            <Route path="/signup" element={<SignIn key="signup" isNew />} />
            <Route path="/signin" element={<SignIn key="signin" />} />
          </Route>
          <Route element={<SignedInOnly />}>
            <Route path="/join/:code?" element={<Join />} />
            <Route path="/account" element={<Account />} />
            <Route path="/exams" element={<ChooseExam />} />
            <Route element={<WithExam />}>
              <Route path="/" element={<Today />} />
              <Route path="/path" element={<StudyPath />} />
              <Route path="/path/:stepId" element={<StepPage />} />
              <Route path="/difficult" element={<Difficult />} />
              <Route path="/together" element={<Together />} />
              <Route path="/invite" element={<Invite />} />
              <Route path="/exam" element={<ExamDetails />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
      {isGuideOpen && !pathname.startsWith('/join') && <Guide />}
    </Layout>
  );
}

// An invite link is kept in the address while a student logs in or registers.
const INVITE_LINK = /^\/join\/\d{6}$/;

function SignedInOnly() {
  const { status } = useStudy();
  const { pathname } = useLocation();
  if (status !== 'signed-out') return <Outlet />;
  const next = INVITE_LINK.test(pathname) ? `?next=${pathname}` : '';
  return <Navigate to={`/welcome${next}`} replace />;
}

function SignedOutOnly() {
  const { status } = useStudy();
  const [params] = useSearchParams();
  if (status === 'signed-out') return <Outlet />;
  const next = params.get('next') ?? '';
  return <Navigate to={INVITE_LINK.test(next) ? next : '/'} replace />;
}

function WithExam() {
  const { stream } = useStudy();
  return stream ? <Outlet /> : <Navigate to="/exams" replace />;
}

function Loading() {
  const { isOnline, refresh } = useStudy();
  if (isOnline) return <p className="loading" role="status">Loading your answer sheet…</p>;
  return (
    <div className="loading">
      <p>We cannot load your progress right now. It is safe on the server.</p>
      <Button onClick={refresh}>Try again</Button>
    </div>
  );
}
