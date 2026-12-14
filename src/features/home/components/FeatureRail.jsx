import { useEffect, useRef, useState } from 'react';
import { Captions, Hand, Keyboard, MessageSquare, MonitorUp, ShieldCheck, SmilePlus, Smartphone } from 'lucide-react';
import { useReducedMotion, useScrollProgress } from '@/shared/motion/scroll';
import TiltCard from '@/shared/motion/TiltCard';

const FEATURES = [
  { icon: MonitorUp, title: 'Share your screen', text: 'Walk a client through a design, a document or a website.', tone: 'bg-violet text-white' },
  { icon: Captions, title: 'Live captions', text: 'Follow along in noisy places, then keep the transcript.', tone: 'bg-white text-midnight dark:bg-[#1B1E3A] dark:text-white' },
  { icon: SmilePlus, title: 'Reactions', text: 'Send a quick 👍 or 👏 without unmuting.', tone: 'bg-daylight text-midnight' },
  { icon: MessageSquare, title: 'Chat during the call', text: 'Drop links and notes without interrupting anyone.', tone: 'bg-white text-midnight dark:bg-[#1B1E3A] dark:text-white' },
  { icon: Hand, title: 'Raise your hand', text: 'Ask to speak politely in larger meetings.', tone: 'bg-midnight text-white dark:bg-[#262A4D]' },
  { icon: ShieldCheck, title: 'You decide who joins', text: 'Waiting room, mute everyone and per-person permissions.', tone: 'bg-white text-midnight dark:bg-[#1B1E3A] dark:text-white' },
  { icon: Keyboard, title: 'Keyboard shortcuts', text: 'M to mute, V for camera, ? to see them all.', tone: 'bg-violet text-white' },
  { icon: Smartphone, title: 'Made for phones', text: 'Big buttons and layouts that fit one hand.', tone: 'bg-white text-midnight dark:bg-[#1B1E3A] dark:text-white' },
];

/**
 * Vertical scroll moves the cards sideways while the section is pinned.
 * The travel distance is measured so the last card always ends on screen.
 */
function FeatureRail() {
  const trackRef = useRef(null);
  const [travel, setTravel] = useState(0);
  const sectionRef = useScrollProgress({ mode: 'pin' });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const track = trackRef.current;
    if (!track) {
      return undefined;
    }
    const measure = () => setTravel(Math.max(0, track.scrollWidth - window.innerWidth + 40));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="features-title"
      className="relative motion-reduce:h-auto"
      style={reduceMotion ? undefined : { height: `calc(100dvh + ${travel}px)`, '--p': 0 }}
    >
      <div className="sticky top-0 flex h-[100dvh] flex-col justify-center overflow-hidden motion-reduce:relative motion-reduce:h-auto motion-reduce:py-20">
        <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
          <h2 id="features-title" className="max-w-[16ch] font-display text-[34px] font-bold leading-[1.02] tracking-[-0.04em] sm:text-[52px]">
            Built for calls with clients
          </h2>
          <p className="mt-3 max-w-[30rem] text-[17px] leading-7 text-[#4A4F6E] dark:text-[#B4B8D4]">
            Everything you need to present, discuss and decide, without asking anyone to install an app.
          </p>
        </div>

        <div className="mt-10 [perspective:1600px] sm:mt-14">
          <ul
            ref={trackRef}
            className="flex w-max gap-4 pl-5 pr-10 will-change-transform sm:gap-6 sm:pl-[max(2rem,calc((100vw-1180px)/2+2rem))] motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:pr-5"
            style={reduceMotion ? undefined : { transform: `translate3d(calc(var(--p) * -${travel}px), 0, 0)` }}
          >
            {FEATURES.map(({ icon: Icon, title, text, tone }, index) => (
              <li
                key={title}
                className="shrink-0"
                style={
                  reduceMotion
                    ? undefined
                    : { transform: `rotateY(calc((var(--p) - ${(index / (FEATURES.length - 1)).toFixed(3)}) * -26deg))` }
                }
              >
                <TiltCard
                  className={`flex h-[300px] w-[250px] flex-col justify-between rounded-[28px] p-6 shadow-[0_30px_60px_-30px_rgba(21,23,47,0.45)] ring-1 ring-black/5 dark:ring-white/10 sm:h-[340px] sm:w-[300px] sm:p-7 ${tone}`}
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-current/10 [background-color:color-mix(in_srgb,currentColor_12%,transparent)]">
                    <Icon className="h-6 w-6" />
                  </span>
                  <div className="[transform:translateZ(40px)]">
                    <h3 className="font-display text-[26px] font-bold leading-tight tracking-[-0.03em]">{title}</h3>
                    <p className="mt-2 text-[15px] leading-6 opacity-75">{text}</p>
                  </div>
                </TiltCard>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default FeatureRail;
