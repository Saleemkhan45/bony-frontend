import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, X } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { SiteFooter } from '@/shared/layout/SiteLayout';
import { prefersReducedMotion } from '@/shared/motion/scroll';
import { rememberCreatedMeeting } from '@/shared/utils/meetingVisits';
import { buildMeetingPrejoinPath, extractRoomIdFromInput } from '@/shared/utils/roomId';
import CinematicExperience from '../cinematic/CinematicExperience';
import CineNav from '../cinematic/CineNav';
import CineCursor from '../cinematic/CineCursor';
import IntroLoader from '../cinematic/IntroLoader';
import { resetIntroGate, whenIntroDone } from '../cinematic/introGate';
import {
  AiSection,
  FaqSection,
  FeaturesSection,
  FinalCta,
  PricingSection,
  ProductPreview,
  SecuritySection,
  UseCasesSection,
} from '../cinematic/HomeSections';

gsap.registerPlugin(ScrollTrigger);

const MEETING_ID_PATTERN = /^[A-F0-9]{8}$/;

function buildInviteLink(roomId) {
  return typeof window === 'undefined' ? '' : `${window.location.origin}${buildMeetingPrejoinPath(roomId)}`;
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
    <form onSubmit={handleSubmit} className="w-full">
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
      <div className="w-full max-w-[460px] animate-[riseIn_240ms_cubic-bezier(.2,.8,.3,1)] rounded-t-[28px] bg-white p-6 shadow-[0_30px_60px_-20px_rgba(8,11,26,0.45)] dark:bg-[#0F1430] sm:rounded-[28px] sm:p-7">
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
          <Link to="/meetings" className="font-semibold text-violet underline-offset-2 hover:underline dark:text-[#8FA2FF]">
            My meetings
          </Link>
          .
        </p>
        <div className="mt-5 flex items-center gap-2 rounded-2xl bg-haze py-1.5 pl-4 pr-1.5 dark:bg-white/[0.06]">
          <p className="min-w-0 flex-1 truncate text-[15px] text-midnight dark:text-white">{inviteLink}</p>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-midnight shadow-[0_1px_2px_rgba(8,11,26,0.12)] transition-transform hover:bg-[#F7F8FC] active:scale-95 dark:bg-[#1A2142] dark:text-white dark:hover:bg-[#232B55]"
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
  const rootRef = useRef(null);
  // Fresh loader/scene signals each time the home page mounts.
  useState(resetIntroGate);

  async function runCreate(action) {
    if (pendingAction) {
      return;
    }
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

  // Section reveals and smooth in-page navigation.
  useEffect(() => {
    const root = rootRef.current;
    const reduced = prefersReducedMotion();

    // Inertia scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync.
    let lenis = null;
    let tick = null;
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      tick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      lenis.stop();
      whenIntroDone().then(() => lenis?.start());
    }

    const ctx = gsap.context(() => {
      if (reduced) {
        return;
      }
      // Headings rise word by word from behind a mask.
      gsap.utils.toArray('[data-split]').forEach((heading) => {
        gsap.from(heading.querySelectorAll('.word-inner'), {
          yPercent: 110,
          rotate: 4,
          duration: 1.2,
          stagger: 0.06,
          ease: 'expo.out',
          scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
        });
      });

      gsap.utils.toArray('[data-reveal]').forEach((element) => {
        const siblings = element.parentElement ? [...element.parentElement.children] : [];
        const index = Math.max(0, siblings.indexOf(element));
        gsap.from(element, {
          y: 56,
          opacity: 0,
          rotateX: 8,
          transformPerspective: 900,
          duration: 1.1,
          delay: (index % 4) * 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 90%', once: true },
        });
      });
    }, root);

    function handleClick(event) {
      const anchor = event.target.closest?.('a[href^="#"]');
      if (!anchor) {
        return;
      }
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) {
        return;
      }
      event.preventDefault();
      if (lenis) {
        const distance = Math.abs(target.getBoundingClientRect().top);
        lenis.scrollTo(target, { offset: target.id === "experience" ? 0 : -40, duration: Math.min(2.6, 0.8 + distance / 3500) });
      } else {
        target.scrollIntoView();
      }
    }
    root.addEventListener('click', handleClick);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);

    return () => {
      ctx.revert();
      if (tick) {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
      }
      lenis?.destroy();
      lenis = null;
      root.removeEventListener('click', handleClick);
      window.removeEventListener('load', refresh);
    };
  }, []);

  const isStarting = isStartingMeeting || pendingAction === 'now';
  const startNow = () => runCreate('now');

  return (
    <div ref={rootRef} className="dark relative min-h-[100dvh] overflow-x-clip bg-void font-sans text-white selection:bg-daylight/30">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-midnight">
        Skip to content
      </a>
      <IntroLoader />
      <CineCursor />
      <div className="film-grain pointer-events-none fixed -inset-[10%] z-[35]" aria-hidden="true" />
      <div className="pointer-events-none fixed inset-0 z-[34] [background:radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgba(0,0,0,0.55))]" aria-hidden="true" />
      <CineNav onStart={startNow} isStarting={isStarting} />
      <main id="main">
        <CinematicExperience onStart={startNow} isStarting={isStarting} />
        <div className="relative z-10 bg-void">
          <div className="pointer-events-none absolute inset-x-0 -top-40 h-40 bg-gradient-to-b from-transparent to-void" aria-hidden="true" />
          <FeaturesSection />
          <ProductPreview onStart={startNow} />
          <AiSection />
          <SecuritySection />
          <PricingSection onStart={startNow} />
          <UseCasesSection />
          <FaqSection />
          <FinalCta
            onStart={startNow}
            onLater={() => runCreate('later')}
            isStarting={isStarting || pendingAction === 'later'}
            joinForm={<JoinByCodeForm onJoin={onJoinRoom} />}
          />
        </div>
      </main>
      <div className="relative z-10 border-t border-white/[0.06]">
        <SiteFooter />
      </div>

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
    </div>
  );
}

export default MeetHomePage;
