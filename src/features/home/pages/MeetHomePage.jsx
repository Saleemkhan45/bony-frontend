import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Captions,
  Copy,
  Hand,
  Keyboard,
  Link2,
  MessageSquare,
  Moon,
  MonitorUp,
  ShieldCheck,
  SmilePlus,
  Sun,
  Video,
  X,
} from 'lucide-react';
import SiteLayout from '@/shared/layout/SiteLayout';
import { rememberCreatedMeeting } from '@/shared/utils/meetingVisits';
import { buildMeetingPrejoinPath, extractRoomIdFromInput } from '@/shared/utils/roomId';
import CallGlobe from '../components/CallGlobe';
import { useWorldClockRows } from '../components/worldTime';

const MEETING_ID_PATTERN = /^[A-F0-9]{8}$/;

const STEPS = [
  { title: 'Start a meeting', text: 'One click creates a private room. No sign-up, no download.' },
  { title: 'Send the link', text: 'Share it on WhatsApp, email or anywhere. The link is the invitation.' },
  { title: 'Talk face to face', text: 'People join from a phone or laptop in their own time zone.' },
];

const FEATURES = [
  { icon: MonitorUp, title: 'Share your screen', text: 'Walk a client through a design, a document or a website.' },
  { icon: Captions, title: 'Live captions', text: 'Follow along in noisy places, then keep the transcript.' },
  { icon: SmilePlus, title: 'Reactions', text: 'Send a quick 👍 or 👏 without unmuting.' },
  { icon: MessageSquare, title: 'Chat during the call', text: 'Drop links and notes without interrupting anyone.' },
  { icon: Hand, title: 'Raise your hand', text: 'Ask to speak politely in larger meetings.' },
  { icon: ShieldCheck, title: 'You decide who joins', text: 'Waiting room, mute everyone and per-person permissions.' },
  { icon: Keyboard, title: 'Keyboard shortcuts', text: 'M to mute, V for camera, ? to see them all.' },
  { icon: Video, title: 'Works on any phone', text: 'Large buttons and layouts made for one-handed use.' },
];

function buildInviteLink(roomId) {
  return typeof window === 'undefined' ? '' : `${window.location.origin}${buildMeetingPrejoinPath(roomId)}`;
}

function WorldPanel() {
  const rows = useWorldClockRows();

  return (
    <section
      aria-label="Current time around the world"
      className="relative overflow-hidden rounded-[32px] bg-midnight text-white shadow-[0_40px_80px_-40px_rgba(21,23,47,0.75)] ring-1 ring-white/5 dark:bg-[#15183A]"
    >
      <div className="relative mx-auto aspect-square w-full max-w-[420px] px-6 pt-4 motion-safe:animate-[fadeIn_900ms_ease-out_200ms_both]">
        <CallGlobe cities={rows} className="h-full w-full" />
      </div>

      <div className="relative -mt-10 px-5 pb-5 sm:px-7 sm:pb-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Right now, around the world</h2>
          <span className="flex items-center gap-1.5 text-xs text-white/60">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-daylight motion-reduce:animate-none" aria-hidden="true" />
            Live
          </span>
        </div>

        <ul className="mt-3 grid grid-cols-1 gap-x-6 min-[480px]:grid-cols-2">
          {rows.map((row) => (
            <li key={row.timeZone} className="flex items-center gap-3 border-t border-white/10 py-2.5">
              <span
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  row.isDay ? 'bg-daylight/15 text-daylight' : 'bg-white/[0.08] text-[#B9B4FF]'
                }`}
                aria-hidden="true"
              >
                {row.isDay ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium">{row.city}</p>
                <p className={`truncate text-[12px] ${row.isYou ? 'text-daylight' : 'text-white/55'}`}>
                  {row.difference}
                  {!row.isYou && row.isWorkingHours ? ', at work' : ''}
                </p>
              </div>
              <p
                className={`font-display text-[22px] font-semibold tabular-nums tracking-[-0.03em] ${
                  row.isDay ? 'text-white' : 'text-white/70'
                }`}
              >
                {row.time}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function JoinByCodeForm({ onJoin }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const roomId = extractRoomIdFromInput(value);

    if (!MEETING_ID_PATTERN.test(roomId)) {
      setError('That code doesn’t look right. Codes have 8 letters and numbers, like E76E02C1, or paste the full invite link.');
      return;
    }

    setError('');
    onJoin(roomId);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-7 max-w-[30rem]">
      <label htmlFor="join-code" className="text-sm font-medium text-[#2C3052] dark:text-[#D5D8EA]">
        Got a meeting code or link?
      </label>
      <div className="mt-2 flex items-stretch gap-2">
        <input
          id="join-code"
          type="text"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) {
              setError('');
            }
          }}
          placeholder="E76E02C1 or invite link"
          autoComplete="off"
          spellCheck="false"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'join-code-error' : undefined}
          className={`h-12 min-w-0 flex-1 rounded-2xl border bg-white px-4 text-base text-midnight outline-none transition placeholder:text-[#9A9FB8] focus:border-violet focus:ring-2 focus:ring-violet/25 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-[#7A7FA0] ${
            error ? 'border-[#E5484D]' : 'border-[#D9DCEA] dark:border-white/10'
          }`}
        />
        <button
          type="submit"
          disabled={!value.trim()}
          className="h-12 shrink-0 rounded-2xl bg-midnight px-5 text-[15px] font-semibold text-white transition-[background-color,transform] hover:bg-dusk active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 disabled:bg-[#C9CCDB] disabled:active:scale-100 dark:bg-white dark:text-midnight dark:hover:bg-[#E1E4EF] dark:disabled:bg-white/15 dark:disabled:text-white/40"
        >
          Join
        </button>
      </div>
      {error ? (
        <p id="join-code-error" className="mt-2 text-sm text-[#C9373C] dark:text-[#FF8A8E]">
          {error}
        </p>
      ) : null}
    </form>
  );
}

function MeetingLinkDialog({ roomId, onClose, onJoinNow }) {
  const [copied, setCopied] = useState(false);
  const inviteLink = buildInviteLink(roomId);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-midnight/50 animate-[fadeIn_160ms_ease-out] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="meeting-link-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-[460px] animate-[riseIn_240ms_cubic-bezier(.2,.8,.3,1)] rounded-t-[28px] bg-white p-6 shadow-[0_30px_60px_-20px_rgba(21,23,47,0.45)] dark:bg-[#1B1E3A] sm:rounded-[28px] sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h2 id="meeting-link-title" className="font-display text-2xl font-semibold tracking-[-0.02em] text-midnight dark:text-white">
            Your meeting link is ready
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#5A5F7D] hover:bg-haze dark:text-[#A9AECB] dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-2 text-[15px] leading-6 text-[#5A5F7D] dark:text-[#A9AECB]">
          Send it to the people you&apos;re meeting. Anyone with the link can ask to join, now or later. You can
          find it again in{' '}
          <Link to="/meetings" className="font-semibold text-violet underline-offset-2 hover:underline dark:text-[#A9A0FA]">
            My meetings
          </Link>
          .
        </p>
        <div className="mt-5 flex items-center gap-2 rounded-2xl bg-haze py-1.5 pl-4 pr-1.5 dark:bg-white/[0.06]">
          <p className="min-w-0 flex-1 truncate text-[15px] text-midnight dark:text-white">{inviteLink}</p>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-midnight shadow-[0_1px_2px_rgba(21,23,47,0.12)] transition-transform hover:bg-[#F7F8FC] active:scale-95 dark:bg-[#2A2E55] dark:text-white dark:hover:bg-[#33386A]"
          >
            <Copy className="h-4 w-4" />
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-2xl px-5 text-[15px] font-semibold text-[#2C3052] hover:bg-haze dark:text-[#D5D8EA] dark:hover:bg-white/10"
          >
            Done
          </button>
          <button
            type="button"
            onClick={onJoinNow}
            className="h-12 rounded-2xl bg-violet px-6 text-[15px] font-semibold text-white transition-[background-color,transform] hover:bg-violet-deep active:scale-[0.98]"
          >
            Join the meeting now
          </button>
        </div>
      </div>
    </div>
  );
}

function MeetHomePage({ isStartingMeeting = false, onCreateRoom, onJoinRoom }) {
  const [laterRoomId, setLaterRoomId] = useState('');
  const [pendingAction, setPendingAction] = useState('');

  async function runCreate(action) {
    setPendingAction(action);
    const roomId = await onCreateRoom();
    setPendingAction('');

    if (!roomId) {
      return;
    }

    if (action === 'later') {
      rememberCreatedMeeting(roomId);
      setLaterRoomId(roomId);
    } else {
      onJoinRoom(roomId);
    }
  }

  return (
    <SiteLayout>
      <section className="mx-auto grid w-full max-w-[1180px] items-center gap-10 px-5 pb-16 pt-4 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:pb-24 lg:pt-10">
        <div>
          <h1 className="max-w-[13ch] font-display text-[44px] font-bold leading-[0.98] tracking-[-0.045em] motion-safe:animate-[riseIn_700ms_cubic-bezier(.2,.8,.3,1)_both] sm:text-[64px] lg:text-[76px]">
            Meet anyone, in any time zone.
          </h1>
          <div className="motion-safe:animate-[riseIn_700ms_cubic-bezier(.2,.8,.3,1)_120ms_both]">
            <p className="mt-6 max-w-[34rem] text-lg leading-8 text-[#4A4F6E] dark:text-[#B4B8D4]">
              Start a video call in your browser and send the link. Clients and teammates join from their phone or
              laptop, wherever they are.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={isStartingMeeting}
                onClick={() => runCreate('now')}
                className="group inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-violet px-7 text-base font-semibold text-white shadow-[0_14px_30px_-14px_rgba(91,75,245,0.8)] transition-[background-color,transform,box-shadow] hover:-translate-y-0.5 hover:bg-violet-deep hover:shadow-[0_20px_36px_-14px_rgba(91,75,245,0.85)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70 dark:focus-visible:ring-offset-ink"
              >
                {pendingAction === 'now' ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <Video className="h-5 w-5 transition-transform group-hover:scale-110" />
                )}
                Start a meeting
              </button>
              <button
                type="button"
                disabled={isStartingMeeting}
                onClick={() => runCreate('later')}
                className="inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl border border-[#D9DCEA] bg-white px-6 text-base font-semibold text-midnight transition-[border-color,transform] hover:border-[#C4C8DC] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70 dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:border-white/25 dark:focus-visible:ring-offset-ink"
              >
                {pendingAction === 'later' ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-violet/30 border-t-violet" />
                ) : (
                  <Link2 className="h-5 w-5 text-violet dark:text-[#A9A0FA]" />
                )}
                Get a link for later
              </button>
            </div>

            <JoinByCodeForm onJoin={onJoinRoom} />
          </div>
        </div>

        <WorldPanel />
      </section>

      <section id="how-it-works" className="scroll-mt-6 bg-white px-5 py-16 dark:bg-[#121533] sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[1180px]">
          <h2 className="max-w-[18ch] font-display text-[34px] font-bold leading-[1.05] tracking-[-0.035em] sm:text-[48px]">
            From hello to face to face in three steps
          </h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, index) => (
              <li key={step.title} className="border-t-2 border-midnight pt-5 dark:border-white/80">
                <span className="font-display text-[56px] font-bold leading-none tracking-[-0.05em] text-violet dark:text-[#A9A0FA]">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 max-w-[28ch] text-[15px] leading-7 text-[#5A5F7D] dark:text-[#A9AECB]">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="max-w-[14ch] font-display text-[34px] font-bold leading-[1.05] tracking-[-0.035em] sm:text-[48px]">
              Built for calls with clients
            </h2>
            <p className="mt-5 max-w-[28rem] text-[17px] leading-8 text-[#4A4F6E] dark:text-[#B4B8D4]">
              Everything you need to present, discuss and decide, without asking anyone to install an app.
            </p>
            <Link
              to="/pricing"
              className="mt-6 inline-flex h-12 items-center rounded-2xl border border-[#D9DCEA] px-5 text-[15px] font-semibold transition-colors hover:border-[#C4C8DC] hover:bg-white dark:border-white/10 dark:hover:bg-white/[0.06]"
            >
              See what&apos;s included for free
            </Link>
          </div>
          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-soft text-violet dark:bg-violet/20 dark:text-[#B9B4FF]">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-[17px] font-semibold">{title}</h3>
                  <p className="mt-1 text-[15px] leading-6 text-[#5A5F7D] dark:text-[#A9AECB]">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {laterRoomId ? (
        <MeetingLinkDialog
          roomId={laterRoomId}
          onClose={() => setLaterRoomId('')}
          onJoinNow={() => {
            const roomId = laterRoomId;
            setLaterRoomId('');
            onJoinRoom(roomId);
          }}
        />
      ) : null}
    </SiteLayout>
  );
}

export default MeetHomePage;
