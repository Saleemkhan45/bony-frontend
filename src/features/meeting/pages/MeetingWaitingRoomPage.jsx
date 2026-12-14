import { Video } from 'lucide-react';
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
    <div className="flex min-h-[100dvh] flex-col bg-white text-[#202124]">
      <header className="flex h-16 items-center justify-between px-4 sm:px-6">
        <a href="/" className="flex items-center gap-2" aria-label="Bony home">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#6658f5] text-white">
            <Video className="h-5 w-5" />
          </span>
          <span className="text-[22px] font-semibold tracking-tight text-[#3c4043]">
            Bony <span className="font-normal text-[#5f6368]">Meet</span>
          </span>
        </a>
        <span className="text-sm text-[#5f6368]">
          Meeting code: <span className="font-medium text-[#202124]">{waitingRoom.roomId}</span>
        </span>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
        {isDenied ? (
          <>
            <h1 className="text-[28px] font-normal leading-9 sm:text-[32px]">You can&apos;t join this call</h1>
            <p className="mt-3 max-w-[30rem] text-base leading-7 text-[#5f6368]">
              Someone in the call denied your request to join. You can return home and try again later.
            </p>
          </>
        ) : (
          <>
            <span
              className="h-12 w-12 animate-spin rounded-full border-4 border-[#e8e6ff] border-t-[#6658f5]"
              role="status"
              aria-label="Waiting to be let in"
            />
            <h1 className="mt-8 text-[28px] font-normal leading-9 sm:text-[32px]">Asking to join…</h1>
            <p className="mt-3 max-w-[30rem] text-base leading-7 text-[#5f6368]">
              You&apos;ll join the call when someone lets you in
              {displayName ? (
                <>
                  {' '}as <span className="font-medium text-[#202124]">{displayName}</span>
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
          className={`mt-8 inline-flex h-12 items-center justify-center rounded-lg px-6 text-[15px] font-medium transition-colors ${
            isDenied
              ? 'bg-[#6658f5] text-white hover:bg-[#5848ee]'
              : 'border border-[#dadce0] text-[#6658f5] hover:bg-[#f3f1ff]'
          }`}
        >
          {isDenied ? 'Return to home screen' : 'Leave'}
        </button>
      </main>
    </div>
  );
}

export default MeetingWaitingRoomPage;
