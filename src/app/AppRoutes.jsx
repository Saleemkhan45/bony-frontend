import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import MeetHomePage from '@/features/home/pages/MeetHomePage';
import { buildMeetingPrejoinPath } from '@/shared/utils/roomId';

const MeetingRoutes = lazy(() => import('@/features/meeting/routes/MeetingRoutes'));
const MyMeetingsPage = lazy(() => import('@/features/site/pages/MyMeetingsPage'));
const ProfilePage = lazy(() => import('@/features/site/pages/ProfilePage'));
const PricingPage = lazy(() => import('@/features/site/pages/PricingPage'));
const AboutPage = lazy(() => import('@/features/site/pages/AboutPage'));
const HelpPage = lazy(() => import('@/features/site/pages/HelpPage'));

const SITE_PAGES = [
  ['/meetings', MyMeetingsPage],
  ['/profile', ProfilePage],
  ['/pricing', PricingPage],
  ['/about', AboutPage],
  ['/help', HelpPage],
];

function SitePageFallback() {
  return <div className="min-h-[100dvh] bg-haze dark:bg-ink" aria-busy="true" />;
}

function MeetingRouteFallback({ message = 'Loading meeting experience...' }) {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-haze px-4 text-center dark:bg-ink">
      <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#DCE3FF] border-t-[#4F6BFF] dark:border-white/15 dark:border-t-[#8FA2FF]" />
      <p className="text-base text-[#151B36] dark:text-[#D5D8EA]">{message}</p>
    </div>
  );
}

function AppRoutes() {
  const navigate = useNavigate();
  const location = useLocation();
  const startMeetingModuleRef = useRef(null);
  const startMeetingInFlightRef = useRef(false);
  const [isStartingMeeting, setIsStartingMeeting] = useState(false);
  const [startMeetingError, setStartMeetingError] = useState('');

  useEffect(() => {
    if (!startMeetingError) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => setStartMeetingError(''), 8000);
    return () => window.clearTimeout(timeoutId);
  }, [startMeetingError]);

  function handleJoinRoom(meetingId) {
    navigate(buildMeetingPrejoinPath(meetingId));
  }

  async function getStartMeetingModule() {
    if (startMeetingModuleRef.current) {
      return startMeetingModuleRef.current;
    }

    const module = await import('@/features/meeting/services/startMeetingFromHome');
    startMeetingModuleRef.current = module;
    return module;
  }

  // Creates a room on the backend and returns its ID, or '' when it fails.
  async function handleCreateRoom() {
    if (startMeetingInFlightRef.current) {
      return '';
    }

    startMeetingInFlightRef.current = true;
    setStartMeetingError('');
    setIsStartingMeeting(true);

    let startMeetingModule = null;

    try {
      startMeetingModule = await getStartMeetingModule();
      const { roomId } = await startMeetingModule.startMeetingFromHome({
        timeoutMs: 15000,
      });
      return roomId;
    } catch (error) {
      console.error('[home] Unable to create meeting room', {
        message: error.message,
        status: error.status ?? null,
        code: error.code ?? null,
        payload: error.payload ?? null,
        error,
      });

      setStartMeetingError(
        startMeetingModule?.extractStartMeetingErrorMessage
          ? startMeetingModule.extractStartMeetingErrorMessage(error)
          : error?.message ?? 'Unable to create a meeting right now. Please try again.',
      );
      return '';
    } finally {
      startMeetingInFlightRef.current = false;
      setIsStartingMeeting(false);
    }
  }

  const isHomeRoute = location.pathname === '/';

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={(
            <MeetHomePage
              isStartingMeeting={isStartingMeeting}
              onCreateRoom={handleCreateRoom}
              onJoinRoom={handleJoinRoom}
            />
          )}
        />
        <Route
          path="/meeting/*"
          element={(
            <Suspense fallback={<MeetingRouteFallback />}>
              <MeetingRoutes />
            </Suspense>
          )}
        />
        {SITE_PAGES.map(([path, Page]) => (
          <Route
            key={path}
            path={path}
            element={(
              <Suspense fallback={<SitePageFallback />}>
                <Page />
              </Suspense>
            )}
          />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {isHomeRoute && isStartingMeeting ? (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-haze/80 px-4 backdrop-blur-sm dark:bg-ink/80"
          role="status"
          aria-live="polite"
        >
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#DCE3FF] border-t-[#4F6BFF]" />
            <p className="text-base text-[#151B36] dark:text-[#D5D8EA]">Creating your meeting…</p>
          </div>
        </div>
      ) : null}

      {isHomeRoute && startMeetingError ? (
        <div
          className="fixed inset-x-3 bottom-4 z-[70] mx-auto flex max-w-[560px] items-start gap-3 rounded-lg bg-[#151B36] px-4 py-3.5 text-white shadow-[0_3px_12px_rgba(0,0,0,0.3)] sm:left-6 sm:right-auto sm:mx-0"
          role="alert"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">Couldn&apos;t start the meeting</p>
            <p className="mt-0.5 text-sm text-white/80">{startMeetingError}</p>
          </div>
          <button
            type="button"
            onClick={() => setStartMeetingError('')}
            className="-my-1 h-9 shrink-0 rounded px-3 text-sm font-medium text-[#B8C5FF] hover:bg-white/10"
          >
            Dismiss
          </button>
        </div>
      ) : null}
    </>
  );
}

export default AppRoutes;
