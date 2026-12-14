import BrandMark from '@/shared/ui/BrandMark';
import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PermissionGate from '../components/PermissionGate';
import useWaitingRoom from '../hooks/useWaitingRoom';
import { buildMeetingRoomPath } from '../utils/meetingRoom';

function MeetingWaitingRoomPage() {
  const navigate = useNavigate();
  const { roomId = '' } = useParams();
  const waitingRoom = useWaitingRoom(roomId);

  useEffect(() => {
    if (waitingRoom.admissionStatus !== 'admitted') {
      return;
    }

    navigate(buildMeetingRoomPath(waitingRoom.roomId), {
      replace: true,
    });
  }, [navigate, waitingRoom.admissionStatus, waitingRoom.roomId]);

  async function handleLeave() {
    try {
      await waitingRoom.leaveWaitingRoom();
    } finally {
      navigate('/');
    }
  }

  const isDenied = waitingRoom.admissionStatus === 'denied';
  const displayName = waitingRoom.participant?.userName ?? '';

  return (
    <div className="flex min-h-[100dvh] flex-col bg-haze dark:bg-ink text-[#080B1A] dark:text-white">
      <header className="flex h-16 items-center justify-between px-4 sm:px-6">
        <BrandMark />
        <span className="text-sm text-[#5A5F7D] dark:text-[#A9AECB]">
          Meeting code: <span className="font-medium text-[#080B1A] dark:text-white">{waitingRoom.roomId}</span>
        </span>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
        {isDenied ? (
          <>
            <h1 className="text-[28px] font-display font-bold tracking-[-0.035em] leading-9 sm:text-[32px]">You can&apos;t join this call</h1>
            <p className="mt-3 max-w-[30rem] text-base leading-7 text-[#5A5F7D] dark:text-[#A9AECB]">
              Someone in the call denied your request to join. You can return home and try again later.
            </p>
          </>
        ) : (
          <>
            <span
              className="h-12 w-12 animate-spin rounded-full border-4 border-[#DCE3FF] border-t-[#4F6BFF]"
              role="status"
              aria-label="Waiting to be let in"
            />
            <h1 className="mt-8 text-[28px] font-display font-bold tracking-[-0.035em] leading-9 sm:text-[32px]">Asking to join…</h1>
            <p className="mt-3 max-w-[30rem] text-base leading-7 text-[#5A5F7D] dark:text-[#A9AECB]">
              You&apos;ll join the call when someone lets you in
              {displayName ? (
                <>
                  {' '}as <span className="font-medium text-[#080B1A] dark:text-white">{displayName}</span>
                </>
              ) : null}
              .
            </p>
          </>
        )}

        {waitingRoom.authStatus === 'error' && waitingRoom.authError ? (
          <div className="mt-6 w-full max-w-[480px] text-left">
            <PermissionGate
              title="Unable to authenticate your meeting session"
              description={waitingRoom.authError}
              tone="error"
            />
          </div>
        ) : null}

        {waitingRoom.status === 'error' && waitingRoom.error ? (
          <div className="mt-6 w-full max-w-[480px] text-left">
            <PermissionGate title="Unable to refresh the waiting room" description={waitingRoom.error} tone="error" />
          </div>
        ) : null}

        <button
          type="button"
          onClick={handleLeave}
          className={`mt-8 inline-flex h-12 items-center justify-center rounded-2xl px-6 text-[15px] font-medium transition-colors ${
            isDenied
              ? 'bg-[#4F6BFF] text-white hover:bg-[#3B55E6]'
              : 'border border-[#D9DCEA] dark:border-white/10 text-[#4F6BFF] dark:text-[#8FA2FF] hover:bg-[#E6EBFF] dark:hover:bg-[#4F6BFF]/20'
          }`}
        >
          {isDenied ? 'Return to home screen' : 'Leave'}
        </button>
      </main>
    </div>
  );
}

export default MeetingWaitingRoomPage;
