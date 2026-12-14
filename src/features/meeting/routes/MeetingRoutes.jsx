import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

const MeetingPrejoinPage = lazy(() => import('@/features/meeting/pages/MeetingPrejoinPage'));
const MeetingRecapPage = lazy(() => import('@/features/meeting/pages/MeetingRecapPage'));
const MeetingRoomPage = lazy(() => import('@/features/meeting/pages/MeetingRoomPage'));
const MeetingWaitingRoomPage = lazy(() => import('@/features/meeting/pages/MeetingWaitingRoomPage'));

function MeetingRouteFallback({ message = 'Loading meeting experience...' }) {
  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center gap-5 px-4 text-center">
      <span className="relative inline-flex h-14 w-14 items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-white/10 border-t-daylight [animation-duration:1.2s]" />
        <span className="h-6 w-6 rounded-full bg-[radial-gradient(circle_at_35%_30%,#E8FDFF,#2EE6F0_35%,#4F6BFF_75%)] shadow-[0_0_30px_rgba(46,230,240,0.7)]" />
      </span>
      <p className="text-sm font-medium text-white/70">{message}</p>
    </div>
  );
}

/**
 * Every meeting screen shares the website's look: always dark, a deep space backdrop
 * with soft cyan and violet light, and a faint grid (no animated grain, to keep calls light on battery).
 */
function MeetingShell({ children }) {
  // The call screens never scroll sideways. Elements injected by browser extensions can make
  // the page wider than a phone screen; snap any horizontal scroll straight back.
  useEffect(() => {
    const resetHorizontalScroll = () => {
      if (window.scrollX !== 0) {
        window.scrollTo(0, window.scrollY);
      }
    };
    resetHorizontalScroll();
    window.addEventListener('scroll', resetHorizontalScroll, { passive: true });
    return () => window.removeEventListener('scroll', resetHorizontalScroll);
  }, []);

  return (
    <div className="ms-room dark relative min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip bg-void font-sans text-white">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 [background:radial-gradient(55%_45%_at_50%_110%,rgba(46,230,240,0.13),transparent_70%),radial-gradient(45%_40%_at_85%_0%,rgba(139,92,246,0.16),transparent_70%),radial-gradient(40%_35%_at_10%_10%,rgba(79,107,255,0.12),transparent_70%)]" />
        <div className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(70%_60%_at_50%_40%,black,transparent)]" />
      </div>
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}

function MeetingRoutes() {
  return (
    <MeetingShell>
    <Routes>
      <Route
        path=":roomId/prejoin"
        element={(
          <Suspense fallback={<MeetingRouteFallback message="Preparing your meeting setup..." />}>
            <MeetingPrejoinPage />
          </Suspense>
        )}
      />
      <Route
        path=":roomId/waiting"
        element={(
          <Suspense fallback={<MeetingRouteFallback message="Opening the waiting room..." />}>
            <MeetingWaitingRoomPage />
          </Suspense>
        )}
      />
      <Route
        path=":roomId"
        element={(
          <Suspense fallback={<MeetingRouteFallback message="Connecting to your meeting room..." />}>
            <MeetingRoomPage />
          </Suspense>
        )}
      />
      <Route
        path=":roomId/recap"
        element={(
          <Suspense fallback={<MeetingRouteFallback message="Loading your meeting recap..." />}>
            <MeetingRecapPage />
          </Suspense>
        )}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </MeetingShell>
  );
}

export default MeetingRoutes;
