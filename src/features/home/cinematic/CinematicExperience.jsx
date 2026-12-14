import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, FileText, Lock, MessageSquare, MonitorUp, ShieldCheck, UserCheck, Video } from 'lucide-react';
import { prefersReducedMotion } from '@/shared/motion/scroll';
import Magnetic from './Magnetic';
import { createSceneState } from './sceneState';

gsap.registerPlugin(ScrollTrigger);

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

const HERO_LINES = ['Meet beyond', 'limits.'];

const WORKS_IN = ['Chrome', 'Safari', 'Edge', 'Firefox', 'Android', 'iPhone', 'iPad', 'Windows', 'macOS', 'Linux', 'Chromebook'];

function Chapter({ id, align = 'left', title, children, reduced, width = 'max-w-[30rem]' }) {
  const position =
    align === 'right'
      ? 'items-end text-right sm:pr-[6vw]'
      : align === 'center'
        ? 'items-center text-center'
        : 'items-start text-left sm:pl-[6vw]';
  return (
    <div
      data-chapter={id}
      className={`${reduced ? 'relative min-h-[70vh] py-24' : 'absolute inset-0 invisible'} flex flex-col justify-end px-6 pb-[12vh] ${align === 'center' ? 'sm:pb-[9vh]' : 'sm:justify-center sm:pb-0'} ${position}`}
    >
      <div className={width}>
        <h2 className="chapter-title font-cine text-[46px] leading-[0.95] tracking-[-0.01em] text-white sm:text-[68px] lg:text-[84px]">{title}</h2>
        <div className="chapter-body mt-5 text-[16px] leading-7 text-white/65 sm:text-[17px]">{children}</div>
      </div>
    </div>
  );
}

/** Glass panels of the collaboration chapter: built in DOM so the text stays sharp. */
function Workspace({ reduced }) {
  return (
    <div
      data-workspace
      className={`${reduced ? 'relative mx-auto mt-6 h-[440px] max-w-[880px]' : 'pointer-events-none absolute inset-0'} [perspective:1600px]`}
      aria-hidden="true"
    >
      <div className="absolute left-1/2 top-[14%] h-[52%] w-[min(88vw,820px)] -translate-x-1/2 [transform-style:preserve-3d] lg:left-auto lg:right-[5vw] lg:top-1/2 lg:h-[60%] lg:w-[min(54vw,760px)] lg:translate-x-0 lg:-translate-y-1/2">
        {/* Shared screen */}
        <div data-panel className="glass-panel absolute left-0 top-0 h-[72%] w-[64%] p-4 sm:p-5">
          <div className="flex items-center gap-2 text-[11px] text-white/60 sm:text-xs">
            <MonitorUp className="h-3.5 w-3.5 text-daylight" /> Lina is presenting
          </div>
          <p className="mt-3 font-display text-[15px] font-semibold text-white sm:text-xl">Launch plan, week 3</p>
          <div className="mt-4 flex h-[46%] items-end gap-2 sm:gap-3">
            {[38, 62, 48, 80, 66, 92].map((height, index) => (
              <span
                key={index}
                className="flex-1 rounded-t-md bg-gradient-to-t from-electric/40 to-daylight"
                style={{ height: `${height}%`, opacity: 0.55 + index * 0.08 }}
              />
            ))}
          </div>
        </div>
        {/* Captions */}
        <div data-panel className="glass-panel absolute bottom-0 left-[4%] w-[60%] px-4 py-3">
          <p className="text-[12px] leading-5 text-white/90 sm:text-sm">
            <span className="font-semibold text-daylight">Amelia</span> Let&apos;s ship the new onboarding on Monday.
          </p>
        </div>
        {/* Chat */}
        <div data-panel className="glass-panel absolute right-0 top-[6%] w-[32%] space-y-2 p-3 sm:p-4">
          <p className="flex items-center gap-1.5 text-[11px] text-white/60 sm:text-xs">
            <MessageSquare className="h-3.5 w-3.5" /> Chat
          </p>
          <p className="rounded-xl bg-white/10 px-3 py-2 text-[11px] text-white sm:text-[13px]">Slides are in the doc 👇</p>
          <p className="ml-auto w-fit rounded-xl bg-electric px-3 py-2 text-[11px] text-white sm:text-[13px]">Got it, thanks!</p>
        </div>
        {/* Shared doc */}
        <div data-panel className="glass-panel absolute bottom-[4%] right-[2%] w-[30%] p-3 sm:p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white sm:text-sm">
            <FileText className="h-4 w-4 text-aurora" /> Launch notes
          </p>
          <div className="mt-2 space-y-1.5">
            <span className="block h-1.5 w-full rounded bg-white/20" />
            <span className="block h-1.5 w-4/5 rounded bg-white/15" />
            <span className="block h-1.5 w-3/5 rounded bg-white/10" />
          </div>
        </div>
        {/* People */}
        <div data-panel className="glass-panel absolute -top-[14%] left-[30%] flex items-center gap-2 rounded-full px-3 py-2">
          {['A', 'K', 'S', 'D', 'L'].map((initial, index) => (
            <span
              key={initial}
              className="-ml-3 inline-flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold text-white ring-2 ring-[#0A0E22] first:ml-0 sm:h-8 sm:w-8"
              style={{ background: ['#4F6BFF', '#8B5CF6', '#0EA5B7', '#C026D3', '#2563EB'][index] }}
            >
              {initial}
            </span>
          ))}
          <span className="text-[11px] text-white/70 sm:text-xs">5 in the call</span>
        </div>
      </div>
    </div>
  );
}

function CinematicExperience({ onStart, isStarting }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const [reduced] = useState(prefersReducedMotion);
  const [webgl] = useState(supportsWebGL);

  useEffect(() => {
    const root = rootRef.current;
    const state = createSceneState();
    let scene = null;
    let disposed = false;
    const isSmall = window.matchMedia('(max-width: 640px)').matches;
    // Phones: the hero orb sits lower (below the buttons) and later chapters lift it above the text.
    const heroY = isSmall ? -4.1 : -3.35;
    const lift = isSmall ? 1.15 : 0;
    state.orbY = heroY;

    if (webgl && canvasRef.current) {
      import('./SphereScene').then(({ SphereScene }) => {
        if (disposed) {
          return;
        }
        scene = new SphereScene(canvasRef.current, state, { reducedMotion: reduced, isSmall });
        gsap.to(canvasRef.current, { opacity: 1, duration: 1.6, ease: 'power2.out' });
      });
    }

    const ctx = gsap.context(() => {
      if (reduced) {
        Object.assign(state, { orbY: heroY, orbScale: 2.1, energy: 0.9, cards: 0.9, lines: 0.3 });
        return;
      }

      // Entrance: the orb rises and brightens, the headline slides up line by line.
      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
      intro
        .fromTo(state, { orbY: heroY - 2, energy: 0 }, { orbY: heroY, energy: 0.9, duration: 2.6 }, 0.1)
        .fromTo(state, { cards: 0, lines: 0 }, { cards: 0.9, lines: 0.28, duration: 2, ease: 'power2.out' }, 0.9)
        .from('[data-hero-line]', { yPercent: 115, rotate: 3, duration: 1.4, stagger: 0.12 }, 0.2)
        .from('[data-hero-fade]', { y: 24, opacity: 0, duration: 1.1, stagger: 0.1 }, 0.75);

      // Chapters start hidden; the scroll timeline reveals them.
      gsap.set('[data-chapter]', { autoAlpha: 0 });
      gsap.set('[data-panel]', { z: -900, rotationY: 24, rotationX: 8, opacity: 0 });

      const chapterIn = (id, at) =>
        tl
          .to(`[data-chapter="${id}"]`, { autoAlpha: 1, duration: 0.4 }, at)
          .from(`[data-chapter="${id}"] .chapter-title`, { yPercent: 40, opacity: 0, filter: 'blur(12px)', duration: 0.8 }, at)
          .from(`[data-chapter="${id}"] .chapter-body`, { y: 30, opacity: 0, duration: 0.7 }, at + 0.25);
      const chapterOut = (id, at) =>
        tl.to(`[data-chapter="${id}"]`, { autoAlpha: 0, y: -40, filter: 'blur(8px)', duration: 0.5 }, at);

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.1,
          onUpdate(self) {
            if (self.progress > 0.002 && intro.isActive()) {
              intro.progress(1);
            }
          },
        },
      });

      // 1 — Enter the experience: the orb rises to centre, the camera moves in.
      tl.to('[data-hero-content]', { opacity: 0, y: -80, duration: 1 }, 0)
        .fromTo(state, { orbY: heroY, orbScale: 2.1, camZ: 9 }, { orbY: lift, orbScale: isSmall ? 1 : 1.25, camZ: 7, duration: 2, immediateRender: false }, 0)
        .fromTo(state, { cards: 0.9, lines: 0.28 }, { cards: 0, lines: 0, duration: 1.2, immediateRender: false }, 0)
        .to(state, { energy: 1, duration: 1 }, 0.5)
        .to(state, { camZ: 6.1, duration: 2, ease: 'none' }, 2)
        .to('[data-bg="cyan"]', { opacity: 0.35, duration: 2 }, 0)
        .to('[data-bg="blue"]', { opacity: 1, duration: 2 }, 0.5);
      chapterIn(1, 1.4);
      chapterOut(1, 3.5);

      // 2 — Connection: participants spread around the hub and link up.
      tl.to(state, { cards: 1, duration: 0.6 }, 4)
        .fromTo(state, { spread: 0 }, { spread: 1, duration: 1.4, immediateRender: false }, 4)
        .to(state, { camZ: isSmall ? 10 : 8.6, orbX: -2.3, orbY: lift * 0.9, duration: 1.6 }, 4)
        .to(state, { orbScale: isSmall ? 0.7 : 0.9, duration: 1.4 }, 4)
        .to(state, { lines: 1, duration: 1.2 }, 5);
      chapterIn(2, 4.6);
      chapterOut(2, 6.6);

      // 3 — Crystal clear: the waveform sweeps through the orb.
      tl.to(state, { lines: 0, cards: 0, duration: 0.8 }, 7)
        .to(state, { wave: 1, duration: 1 }, 7.3)
        .to(state, { orbX: 0, orbY: 1.05, orbScale: 0.62, camZ: 7.6, duration: 1.2 }, 7.2)
        .to('[data-bg="violet"]', { opacity: 0.6, duration: 1.5 }, 7);
      chapterIn(3, 7.8);
      chapterOut(3, 9.4);

      // 4 — Collaboration: the hub steps back and a workspace assembles.
      tl.to(state, { wave: 0, duration: 0.6 }, 9.5)
        .to(state, { orbX: -4.4, orbY: -2.2, orbScale: 0.5, energy: 0.6, duration: 1.2 }, 9.7)
        .to('[data-panel]', { z: 0, rotationY: 0, rotationX: 0, opacity: 1, duration: 1, stagger: 0.14, ease: 'power3.out' }, 10)
        .to('[data-panel]', { z: 380, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'power2.in' }, 12.1);
      chapterIn(4, 10.2);
      chapterOut(4, 12);

      // 5 — Security: a shield forms around the hub.
      tl.to(state, { orbX: -2.1, orbY: lift, orbScale: isSmall ? 0.85 : 1, energy: 0.95, tint: 1, camZ: 7.2, duration: 1.2 }, 12.4)
        .to(state, { shield: 1, duration: 1.2, ease: 'power1.out' }, 12.9)
        .to('[data-bg="blue"]', { opacity: 0.3, duration: 1 }, 12.4)
        .to('[data-bg="violet"]', { opacity: 1, duration: 1 }, 12.4);
      chapterIn(5, 13.2);
      chapterOut(5, 14.7);

      // 6 — Final transformation: everything converges into the MeetSphere mark.
      tl.to(state, { shield: 0, tint: 0, duration: 0.8 }, 15)
        .set(state, { spread: 1 }, 15)
        .to(state, { cards: 1, duration: 0.4 }, 15)
        .to(state, { cardsIn: 1, duration: 1.2, ease: 'power3.in' }, 15.3)
        .to(state, { cards: 0, duration: 0.3 }, 16.3)
        .to(state, { converge: 1, duration: 1.6 }, 15.2)
        .to(state, { ring: 1, duration: 0.8 }, 16.2)
        .to(state, { orbX: 0, orbScale: 0.72, orbY: 1.55, camZ: 9.5, lookY: 0.2, energy: 1.1, duration: 1.4 }, 15.2)
        .to('[data-bg="violet"]', { opacity: 0.35, duration: 1 }, 15)
        .to('[data-bg="cyan"]', { opacity: 1, duration: 1 }, 15.5);
      tl.to('[data-chapter="6"]', { autoAlpha: 1, duration: 0.4 }, 16.4)
        .from('[data-chapter="6"] .chapter-title', { yPercent: 40, opacity: 0, filter: 'blur(12px)', duration: 0.8 }, 16.4)
        .from('[data-chapter="6"] .chapter-body', { y: 30, opacity: 0, duration: 0.7 }, 16.7)
        .to({}, { duration: 0.8 }, 17.2);

      // Stop rendering once the story has scrolled away.
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom top',
        onLeave: () => {
          scene?.setActive(false);
          gsap.to('[data-scene-layer]', { autoAlpha: 0, duration: 0.4 });
        },
        onEnterBack: () => {
          scene?.setActive(true);
          gsap.to('[data-scene-layer]', { autoAlpha: 1, duration: 0.4 });
        },
      });
    }, root);

    return () => {
      disposed = true;
      ctx.revert();
      scene?.dispose();
    };
  }, [reduced, webgl]);

  return (
    <div ref={rootRef} className="relative">
      {/* Fixed scene layer: lighting, WebGL canvas (or a CSS orb when WebGL is missing). */}
      <div data-scene-layer className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div data-bg="blue" className="absolute inset-0 opacity-40 [background:radial-gradient(60%_50%_at_50%_55%,rgba(79,107,255,0.22),transparent_70%)]" />
        <div data-bg="violet" className="absolute inset-0 opacity-0 [background:radial-gradient(50%_45%_at_70%_40%,rgba(139,92,246,0.28),transparent_70%)]" />
        <div data-bg="cyan" className="absolute inset-0 [background:radial-gradient(55%_40%_at_50%_100%,rgba(46,230,240,0.22),transparent_75%)]" />
        <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(70%_60%_at_50%_40%,black,transparent)]" />
        {webgl ? (
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-0" />
        ) : (
          <div className="css-orb absolute left-1/2 top-[78%] h-[70vmin] w-[70vmin] -translate-x-1/2" />
        )}
      </div>

      {/* Hero */}
      <section className="relative z-10 flex min-h-[100svh] flex-col items-center px-5 pt-[18vh] text-center sm:pt-[20vh]" aria-labelledby="hero-title">
        <div data-hero-content className="flex flex-col items-center">
          <h1 id="hero-title" className="font-cine text-[64px] leading-[0.9] tracking-[-0.015em] text-white sm:text-[112px] lg:text-[148px]">
            {HERO_LINES.map((line) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]">
                <span data-hero-line className="block">
                  {line}{' '}
                </span>
              </span>
            ))}
          </h1>
          <p data-hero-fade className="mt-6 max-w-[32rem] text-[17px] leading-7 text-white/70 sm:text-lg">
            Where conversations become experiences. Connect, collaborate and create without boundaries, straight from your
            browser.
          </p>
          <div data-hero-fade className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
            <Magnetic>
              <button
                type="button"
                onClick={onStart}
                disabled={isStarting}
                className="cta-primary inline-flex h-14 items-center gap-2.5 rounded-full px-7 text-[15px] font-semibold"
              >
                <Video className="h-5 w-5" />
                {isStarting ? 'Starting…' : 'Start a meeting'}
              </button>
            </Magnetic>
            <Magnetic>
              <a href="#experience" className="cta-ghost inline-flex h-14 items-center gap-2 rounded-full px-7 text-[15px] font-semibold">
                Explore the experience
                <ArrowDown className="h-4 w-4" />
              </a>
            </Magnetic>
          </div>
          <a data-hero-fade href="#join" className="mt-5 text-sm text-white/55 underline-offset-4 hover:text-white hover:underline">
            Have a meeting code? Join here
          </a>
        </div>

        <div className="absolute inset-x-0 bottom-0 overflow-hidden border-t border-white/[0.06] bg-gradient-to-t from-void/80 to-transparent py-5 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
          <p className="sr-only">Works in {WORKS_IN.join(', ')}.</p>
          <div className="marquee flex w-max gap-12 text-sm font-medium text-white/40" aria-hidden="true">
            {[...WORKS_IN, ...WORKS_IN].map((item, index) => (
              <span key={`${item}-${index}`} className="whitespace-nowrap">
                {index % WORKS_IN.length === 0 ? <span className="mr-12 text-white/60">Works in</span> : null}
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Scroll story */}
      <section id="experience" aria-label="The MeetSphere experience" className={`relative z-10 ${reduced ? '' : 'h-[820vh]'}`}>
        <div ref={stageRef} className={reduced ? 'relative' : 'sticky top-0 h-[100svh] overflow-hidden'}>
          <Chapter id={1} title="Step inside the room." reduced={reduced}>
            One click opens a private meeting room in your browser. Nothing to install, no account to create, nobody kept
            waiting.
          </Chapter>
          <Chapter id={2} align="right" title="Everyone, connected." reduced={reduced} width="max-w-[24rem]">
            Send one link. People join from a phone or laptop anywhere in the world, and their video travels directly between
            devices whenever the network allows.
          </Chapter>
          <Chapter id={3} align="center" title="Every word, crystal clear." reduced={reduced}>
            Echo cancellation and noise suppression run right in the browser, so voices come through clean even from a busy
            café.
          </Chapter>
          <Chapter id={4} title="Work together, live." reduced={reduced} width="max-w-[22rem]">
            Share your screen, chat without interrupting, follow live captions and keep a transcript of what was said.
          </Chapter>
          <Workspace reduced={reduced} />
          <Chapter id={5} align="right" title="Your conversations deserve privacy." reduced={reduced} width="max-w-[28rem]">
            <ul className="space-y-3">
              <li className="flex items-start gap-3 sm:flex-row-reverse sm:text-right">
                <Lock className="mt-1 h-4 w-4 shrink-0 text-daylight" /> Audio and video are encrypted in transit by WebRTC.
              </li>
              <li className="flex items-start gap-3 sm:flex-row-reverse sm:text-right">
                <UserCheck className="mt-1 h-4 w-4 shrink-0 text-daylight" /> Hosts admit each guest from a waiting room.
              </li>
              <li className="flex items-start gap-3 sm:flex-row-reverse sm:text-right">
                <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-daylight" /> Mute everyone, remove someone or lock the room in one tap.
              </li>
            </ul>
          </Chapter>
          <div
            data-chapter={6}
            className={`${reduced ? 'relative min-h-[70vh] py-24' : 'absolute inset-0 invisible'} flex flex-col items-center justify-end px-6 pb-[8vh] text-center`}
          >
            <h2 className="chapter-title max-w-[16ch] font-cine text-[42px] leading-[0.95] text-white sm:text-[64px] lg:text-[76px]">
              Your next great conversation starts here.
            </h2>
            <div className="chapter-body mt-8">
              <Magnetic>
                <button
                  type="button"
                  onClick={onStart}
                  disabled={isStarting}
                  className="cta-primary inline-flex h-14 items-center gap-2.5 rounded-full px-8 text-[15px] font-semibold"
                >
                  <Video className="h-5 w-5" />
                  {isStarting ? 'Starting…' : 'Start a meeting'}
                </button>
              </Magnetic>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default CinematicExperience;
