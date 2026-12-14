import { useEffect, useState } from 'react';
import InlineSpinner from './InlineSpinner';
import SkeletonBlock from './SkeletonBlock';
import SkeletonText from './SkeletonText';

function AppLoader({
  description = '',
  isVisible = false,
  showPreview = false,
  title = 'Preparing your workspace...',
}) {
  // Once faded out the loader is removed entirely: a hidden full-screen blur layer left on
  // top of live video makes Chrome re-blur the camera on every repaint (seen as flashing).
  const [isMounted, setIsMounted] = useState(isVisible);

  useEffect(() => {
    if (isVisible) {
      setIsMounted(true);
      return undefined;
    }
    const timeoutId = window.setTimeout(() => setIsMounted(false), 550);
    return () => window.clearTimeout(timeoutId);
  }, [isVisible]);

  if (!isMounted) {
    return null;
  }

  return (
    <div
      aria-hidden={!isVisible}
      className={`pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-4 transition-all duration-500 ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
      }`}
    >
      <div className="absolute inset-0 bg-void/85 backdrop-blur-md [background-image:radial-gradient(50%_40%_at_50%_100%,rgba(46,230,240,0.16),transparent_70%),radial-gradient(40%_35%_at_80%_10%,rgba(139,92,246,0.18),transparent_70%)]" />

      {showPreview ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-8 hidden justify-center px-5 lg:flex">
          <div className="w-full max-w-[1220px] rounded-[34px] border border-[var(--meeting-border)] bg-white/[0.03] p-6 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.8)]">
            <div className="grid grid-cols-12 gap-4">
              <SkeletonBlock className="col-span-8 h-[230px]" roundedClassName="rounded-[28px]" />
              <div className="col-span-4 space-y-3">
                <SkeletonBlock className="h-16" roundedClassName="rounded-2xl" />
                <SkeletonBlock className="h-16" roundedClassName="rounded-2xl" />
                <SkeletonBlock className="h-16" roundedClassName="rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="relative w-full max-w-[620px] rounded-[30px] border border-[var(--meeting-border)] bg-[#0B1027]/90 px-6 py-6 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:px-8 sm:py-7">
        <div className="flex items-start gap-5">
          <div className="relative inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-[radial-gradient(circle_at_35%_30%,#E8FDFF_0%,#2EE6F0_30%,#4F6BFF_70%,#1A1F7A_100%)] shadow-[0_0_40px_-6px_rgba(46,230,240,0.7)]">
            <span className="absolute inset-[9px] rounded-full border border-white/10 bg-[#0B1027]/95" />
            <span className="absolute inset-0 rounded-full border-[2px] border-transparent border-t-daylight border-r-[#8FA2FF] animate-spin [animation-duration:1.7s]" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/50">
              Live Collaboration
            </p>
            <h2 className="mt-2 text-[22px] font-semibold tracking-tight text-[var(--meeting-text)] sm:text-[24px]">
              {title}
            </h2>
            <p className="mt-3 text-sm leading-7 text-[var(--meeting-muted)]">{description}</p>

            <div className="mt-4">
              <InlineSpinner label="Syncing room context" size="xs" />
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-[22px] border border-[var(--meeting-border)] bg-[var(--meeting-surface-tint)] p-4">
          <SkeletonText lines={2} />
        </div>
      </div>
    </div>
  );
}

export default AppLoader;
